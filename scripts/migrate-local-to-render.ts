import { PrismaClient } from '@prisma/client'

function clientFor(url: string) {
  return new PrismaClient({
    datasources: { db: { url } },
    log: process.env.MIGRATION_DEBUG === '1' ? ['error', 'warn'] : ['error'],
  })
}

type Counts = {
  usersMatched: number
  usersUnmatched: number
  categoriesCreated: number
  categoriesSkipped: number
  transactionsCreated: number
  transactionsSkipped: number
  budgetsCreated: number
  budgetsSkipped: number
}

const dryRun = process.env.MIGRATION_DRY_RUN !== 'false'

async function main() {
  const localUrl = process.env.LOCAL_DATABASE_URL
  const renderUrl = process.env.RENDER_DATABASE_URL

  if (!localUrl || !renderUrl) {
    throw new Error('LOCAL_DATABASE_URL and RENDER_DATABASE_URL must be set')
  }

  const local = clientFor(localUrl)
  const render = clientFor(renderUrl)

  const counts: Counts = {
    usersMatched: 0,
    usersUnmatched: 0,
    categoriesCreated: 0,
    categoriesSkipped: 0,
    transactionsCreated: 0,
    transactionsSkipped: 0,
    budgetsCreated: 0,
    budgetsSkipped: 0,
  }

  const runLog: Array<{ userEmail: string; skipped: string[]; created: string[] }> = []

  try {
    const sourceUsers = await local.user.findMany({
      select: { id: true, email: true, name: true },
    })

    const targetUsers = await render.user.findMany({
      select: { id: true, email: true },
    })

    const targetByEmail = new Map<string, string>()
    const targetByEmailLower = new Map<string, string>()
    for (const u of targetUsers) {
      targetByEmail.set(u.email, u.id)
      targetByEmailLower.set(u.email.toLowerCase(), u.id)
    }

    for (const sourceUser of sourceUsers) {
      const targetUserId =
        targetByEmail.get(sourceUser.email) ??
        targetByEmailLower.get(sourceUser.email.toLowerCase())

      if (!targetUserId) {
        counts.usersUnmatched++
        runLog.push({
          userEmail: sourceUser.email,
          skipped: ['user not found in production'],
          created: [],
        })
        continue
      }

      counts.usersMatched++
      const skipped: string[] = []
      const created: string[] = []

      const sourceCategories = await local.category.findMany({
        where: { userId: sourceUser.id },
        select: {
          id: true, name: true, type: true, icon: true, color: true,
          budgetLimit: true, createdAt: true, updatedAt: true,
        },
      })

      const categoryIdMap = new Map<string, string | null>()

      for (const cat of sourceCategories) {
        const existing = await render.category.findFirst({
          where: { userId: targetUserId, name: cat.name },
          select: { id: true },
        })

        if (existing) {
          categoryIdMap.set(cat.id, existing.id)
          counts.categoriesSkipped++
          skipped.push(`category:${cat.name}`)
          continue
        }

        if (dryRun) {
          categoryIdMap.set(cat.id, null)
          counts.categoriesCreated++
          created.push(`category:${cat.name}`)
          continue
        }

        const createdCat = await render.category.create({
          data: {
            name: cat.name,
            type: cat.type,
            icon: cat.icon,
            color: cat.color,
            budgetLimit: cat.budgetLimit,
            userId: targetUserId,
            createdAt: cat.createdAt,
            updatedAt: cat.updatedAt,
          },
          select: { id: true },
        })

        categoryIdMap.set(cat.id, createdCat.id)
        counts.categoriesCreated++
        created.push(`category:${cat.name}`)
      }

      const sourceTransactions = await local.transaction.findMany({
        where: { userId: sourceUser.id },
        select: {
          id: true, title: true, amount: true, type: true, category: true,
          date: true, paymentMethod: true, description: true, categoryId: true,
          createdAt: true, updatedAt: true,
        },
      })

      for (const tx of sourceTransactions) {
        const existing = await render.transaction.findUnique({
          where: { id: tx.id },
          select: { id: true },
        })

        if (existing) {
          counts.transactionsSkipped++
          skipped.push(`transaction:${tx.id}`)
          continue
        }

        const targetCategoryId =
          tx.categoryId == null
            ? null
            : categoryIdMap.get(tx.categoryId) ?? null

        if (dryRun) {
          counts.transactionsCreated++
          created.push(`transaction:${tx.id}`)
          continue
        }

        await render.transaction.create({
          data: {
            id: tx.id,
            title: tx.title,
            amount: tx.amount,
            type: tx.type,
            category: tx.category,
            date: tx.date,
            paymentMethod: tx.paymentMethod,
            description: tx.description,
            userId: targetUserId,
            categoryId: targetCategoryId,
            createdAt: tx.createdAt,
            updatedAt: tx.updatedAt,
          },
        })

        counts.transactionsCreated++
        created.push(`transaction:${tx.id}`)
      }

      const sourceBudgets = await local.budget.findMany({
        where: { userId: sourceUser.id },
        select: { id: true, month: true, amount: true, createdAt: true, updatedAt: true },
      })

      for (const budget of sourceBudgets) {
        const existing = await render.budget.findFirst({
          where: { userId: targetUserId, month: budget.month },
          select: { id: true },
        })

        if (existing) {
          counts.budgetsSkipped++
          skipped.push(`budget:${budget.month}`)
          continue
        }

        if (dryRun) {
          counts.budgetsCreated++
          created.push(`budget:${budget.month}`)
          continue
        }

        await render.budget.create({
          data: {
            month: budget.month,
            amount: budget.amount,
            userId: targetUserId,
            createdAt: budget.createdAt,
            updatedAt: budget.updatedAt,
          },
        })

        counts.budgetsCreated++
        created.push(`budget:${budget.month}`)
      }

      runLog.push({ userEmail: sourceUser.email, skipped, created })
    }
  } finally {
    await local.$disconnect()
    await render.$disconnect()
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const logFile = `migration-run-${stamp}.json`
  const logPayload = {
    dryRun,
    counts,
    users: runLog,
    generatedAt: new Date().toISOString(),
  }

  const fs = await import('fs')
  fs.writeFileSync(logFile, JSON.stringify(logPayload, null, 2))

  console.log(`SpendWise migration report (dryRun=${dryRun})`)
  console.log(JSON.stringify(counts, null, 2))
  console.log(`Run log written to ${logFile} (counts only; no row data or secrets)`)

  if (dryRun) {
    console.log('No changes were made. Set MIGRATION_DRY_RUN=false to perform the migration.')
  }
}

main().catch((err) => {
  console.error('Migration failed:', err.message)
  process.exit(1)
})
