--
-- PostgreSQL database dump
--

\restrict oRupdpCJNDr2D1tXPHPzUSFfcO6NxcGa1nRzxSu9qn7uBt1ll1IR6goF6vtTj5C

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Account; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public."Account" (
    id text NOT NULL,
    "userId" text NOT NULL,
    provider text NOT NULL,
    "providerAccountId" text NOT NULL
);


ALTER TABLE public."Account" OWNER TO spendwise_app;

--
-- Name: Budget; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public."Budget" (
    id text NOT NULL,
    month text NOT NULL,
    amount numeric(12,2) NOT NULL,
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Budget" OWNER TO spendwise_app;

--
-- Name: Category; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public."Category" (
    id text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    icon text,
    color text,
    "budgetLimit" numeric(12,2),
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Category" OWNER TO spendwise_app;

--
-- Name: Transaction; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public."Transaction" (
    id text NOT NULL,
    title text NOT NULL,
    amount numeric(12,2) NOT NULL,
    type text NOT NULL,
    category text NOT NULL,
    date timestamp(3) without time zone NOT NULL,
    "paymentMethod" text NOT NULL,
    description text,
    "userId" text NOT NULL,
    "categoryId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Transaction" OWNER TO spendwise_app;

--
-- Name: User; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "passwordHash" text,
    "avatarUrl" text,
    currency text DEFAULT 'INR'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO spendwise_app;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: spendwise_app
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO spendwise_app;

--
-- Data for Name: Account; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public."Account" (id, "userId", provider, "providerAccountId") FROM stdin;
cmy1fk3830001zcv0k7j7kjb5	cmy1fhc5s0000zcv08rj7gv4x	google	115065100001542935545
\.


--
-- Data for Name: Budget; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public."Budget" (id, month, amount, "userId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public."Category" (id, name, type, icon, color, "budgetLimit", "userId", "createdAt", "updatedAt") FROM stdin;
cmy1glm4j0004u8v0s54i0j70	Food & Dining	expense	utensils	#7C3AED	4000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.019	2026-12-24 11:09:18.019
cmy1glm7b0005u8v0yjwizrm8	Shopping	expense	shopping-bag	#EC4899	8500.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.119	2026-12-24 11:09:18.119
cmy1glmb50006u8v00a4vv30m	Groceries	expense	shopping-cart	#14B8A6	4500.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.257	2026-12-24 11:09:18.257
cmy1glmdq0007u8v065t50lh9	Transportation	expense	car	#0EA5E9	3000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.35	2026-12-24 11:09:18.35
cmy1glmgd0008u8v0pulntevb	Bills & Utilities	expense	zap	#F59E0B	3500.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.445	2026-12-24 11:09:18.445
cmy1glmip0009u8v0ecc18if6	Entertainment	expense	film	#8B5CF6	2000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.529	2026-12-24 11:09:18.529
cmy1glmkz000au8v0aeschn12	Healthcare	expense	heart-pulse	#EF4444	2500.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.611	2026-12-24 11:09:18.611
cmy1glmnj000bu8v0xq3jspfl	Education	expense	graduation-cap	#6366F1	3000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.703	2026-12-24 11:09:18.703
cmy1glmq8000cu8v0j30lj3d7	Rent	expense	home	#4F46E5	15000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.8	2026-12-24 11:09:18.8
cmy1glmts000du8v0j22zywj7	Travel	expense	plane	#0284C7	4000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:18.929	2026-12-24 11:09:18.929
cmy1glmvu000eu8v0we8m3g1k	Personal Care	expense	smile	#D946EF	2000.00	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:19.002	2026-12-24 11:09:19.002
cmy1glmxr000fu8v0xfh4vh7s	Salary	income	briefcase	#16A34A	\N	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:19.071	2026-12-24 11:09:19.071
cmy1glmzh000gu8v032n67yiu	Freelance Income	income	laptop	#4F46E5	\N	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:19.133	2026-12-24 11:09:19.133
cmy1gln0u000hu8v0iadp7m2s	Business Income	income	trending-up	#0EA5E9	\N	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:19.182	2026-12-24 11:09:19.182
cmy1gln29000iu8v04dcvvvs5	Other Income	income	coins	#7C3AED	\N	cmy1fhc5s0000zcv08rj7gv4x	2026-12-24 11:09:19.233	2026-12-24 11:09:19.233
cmy1gv54a000nu8v02lrqe1dj	Test Debug Cat	expense	gift	#FF0000	1000.00	cmy1gv503000mu8v0tihkr9vt	2026-12-24 11:16:42.538	2026-12-24 11:16:42.538
cmy1h9l6y00016cv0owrf3f2d	Food & Dining	expense	utensils	#7C3AED	4000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.554	2026-12-24 11:27:56.554
cmy1h9l7400026cv0p5215tn7	Shopping	expense	shopping-bag	#EC4899	8500.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.56	2026-12-24 11:27:56.56
cmy1h9l7700036cv014945g9n	Groceries	expense	shopping-cart	#14B8A6	4500.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.563	2026-12-24 11:27:56.563
cmy1h9l7f00046cv05762no8h	Transportation	expense	car	#0EA5E9	3000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.571	2026-12-24 11:27:56.571
cmy1h9l7i00056cv0n2wjibxg	Bills & Utilities	expense	zap	#F59E0B	3500.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.575	2026-12-24 11:27:56.575
cmy1h9l7m00066cv03np7a3dm	Entertainment	expense	film	#8B5CF6	2000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.578	2026-12-24 11:27:56.578
cmy1h9l7t00076cv0qoylo125	Healthcare	expense	heart-pulse	#EF4444	2500.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.585	2026-12-24 11:27:56.585
cmy1h9l7x00086cv0n3ulsbv1	Education	expense	graduation-cap	#6366F1	3000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.589	2026-12-24 11:27:56.589
cmy1h9l8100096cv0lzkd86cq	Rent	expense	home	#4F46E5	15000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.593	2026-12-24 11:27:56.593
cmy1h9l84000a6cv006pv22or	Travel	expense	plane	#0284C7	4000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.596	2026-12-24 11:27:56.596
cmy1h9l87000b6cv0yyuqcuvv	Personal Care	expense	smile	#D946EF	2000.00	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.599	2026-12-24 11:27:56.599
cmy1h9l8c000c6cv0ed778jgt	Salary	income	briefcase	#16A34A	\N	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.604	2026-12-24 11:27:56.604
cmy1h9l8e000d6cv0x642viez	Freelance Income	income	laptop	#4F46E5	\N	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.606	2026-12-24 11:27:56.606
cmy1h9l8h000e6cv02s82xihc	Business Income	income	trending-up	#0EA5E9	\N	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.609	2026-12-24 11:27:56.609
cmy1h9l8k000f6cv0ld3xufmo	Other Income	income	coins	#7C3AED	\N	cmy1h9l6j00006cv02fxffrka	2026-12-24 11:27:56.612	2026-12-24 11:27:56.612
\.


--
-- Data for Name: Transaction; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public."Transaction" (id, title, amount, type, category, date, "paymentMethod", description, "userId", "categoryId", "createdAt", "updatedAt") FROM stdin;
cmy1g84f40001u8v05x17p81j	Swiggy	500.00	expense	Food & Dining	2026-12-24 00:00:00	PhonePe		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-24 10:58:48.544	2026-12-24 10:58:48.544
cmy1ht9je0000ecv0fr9qs2eh	Restaurant	2000.00	expense	Food & Dining	2026-12-24 00:00:00	Credit Card		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-24 11:43:14.57	2026-12-24 11:43:14.57
cmy1g8x980002u8v0y62579wy	Uber	800.00	expense	Transportation	2026-12-24 00:00:00	UPI		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-24 10:59:25.916	2026-12-24 11:43:37.8
cmy1g6w180000u8v0tx8s7lmn	Zudio	3500.00	expense	Shopping	2026-12-24 00:00:00	Google Pay		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-24 10:57:51.02	2026-12-24 11:44:45.624
cmy1ga22u0003u8v0j9wy4fck	Salary	45000.00	income	Salary	2026-12-24 00:00:00	Net Banking		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-24 11:00:18.822	2026-12-24 11:45:09.887
cmy71j6lf00000kv07y63layf	DMart	6500.00	expense	Groceries	2026-12-28 00:00:00	Credit Card		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-28 08:54:07.395	2026-12-28 08:54:07.395
cmy71k3ok00010kv0xonnlymk	Room Rent	8000.00	expense	Rent	2026-12-28 00:00:00	Cash		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-28 08:54:50.276	2026-12-28 08:54:50.276
cmy71mot000020kv0l909ik2y	Avengers Doomsday Movie	1000.00	expense	Entertainment	2026-12-28 00:00:00	PhonePe		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-28 08:56:50.964	2026-12-28 08:56:50.964
cmy71qwd700030kv08evzxzuh	Intrest Income	2500.00	income	Other Income	2026-12-28 00:00:00	Cash		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-28 09:00:07.387	2026-12-28 09:00:07.387
cmy71spnz00040kv0uktshqor	Jio Wi-Fi	1000.00	expense	Bills & Utilities	2026-12-28 00:00:00	Paytm		cmy1fhc5s0000zcv08rj7gv4x	\N	2026-12-28 09:01:32.016	2026-12-28 09:01:32.016
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public."User" (id, name, email, "passwordHash", "avatarUrl", currency, "createdAt", "updatedAt") FROM stdin;
cmy1f43fx0000akv00zy20i4u	Test User	testuser@example.com	$2b$10$1rLVgin3b3PWy.pAzkmGFuuoc5sxKB/GnD5rSng8DFCGEFtaYI0Gm	\N	INR	2026-12-24 10:27:41.037	2026-12-24 10:27:41.037
cmy1famap0001akv0qlwiewk0	Test User	testuser2@example.com	$2b$10$lYUDA.gjW6ahc1haofmK6eaVrl6tRV1ZwvhDhXlTe0VLgK74DUQne	\N	INR	2026-12-24 10:32:45.409	2026-12-24 10:32:45.409
cmy1fhc5s0000zcv08rj7gv4x	Teja	saitejapayyavula12@gmail.com	$2b$10$Mynfo/fseyehhKbNkYKfnOohU.h3LVyBUsftU1S3zCAO9vKt/Qqu.	\N	INR	2026-12-24 10:37:58.865	2026-12-24 10:37:58.865
cmy1g00260002zcv0qe2jbw94	Test User	ep@example.com	$2b$10$9NddqwE4cgCg8BHtrKnRkOm.EDnROcmkVyHqBWYx/srHHybZ2Et9y	\N	INR	2026-12-24 10:52:29.646	2026-12-24 10:52:29.646
cmy1gskzv000ju8v0teqv3vkp	Test User	cattest@example.com	$2b$10$F8nNOoar.iW87DkVyTOk6uAAsOx2q0kBFEg1FDC5iAqLGpxT5fOLi	\N	INR	2026-12-24 11:14:43.147	2026-12-24 11:14:43.147
cmy1gufpa000lu8v0h17jj9yc	Seed Test	seedtest@example.com	$2b$10$5xPnfdghpLZmKqRdgB579ugDWa6wTZIinxz8E4CJrDJb4qLY3k7CK	\N	INR	2026-12-24 11:16:09.598	2026-12-24 11:16:09.598
cmy1gv503000mu8v0tihkr9vt	Debug	debugcat@example.com	$2b$10$XP3lFURj2Msknoq74W8DreZ.TVZGpYInpokuA4ZGdEfA3mzNJGHBq	\N	INR	2026-12-24 11:16:42.387	2026-12-24 11:16:42.387
cmy1gy3jr000ou8v0xp2bvk9l	Seed Test 2	seedtest2@example.com	$2b$10$nZxHvmtjY1aeEkSW3CcT4uUA7Bf4fwLLmda8YoeAnT/uGnVHJoXQa	\N	INR	2026-12-24 11:19:00.471	2026-12-24 11:19:00.471
cmy1h1rli000pu8v0ywnz51e8	Seed Test 3	seedtest3@example.com	$2b$10$qGdr2cPAVy94XVT2pFHrBebsmAa5b7MBzYMlNKjDO2FEZTxHB/dVO	\N	INR	2026-12-24 11:21:51.606	2026-12-24 11:21:51.606
cmy1h3kum000qu8v0nvkyb62y	Seed Test 4	seedtest4@example.com	$2b$10$VBDL4i7mOXHwyqmW4.LH2eiOQS1csJRJiv3ChXAJwm47p89RGoxaW	\N	INR	2026-12-24 11:23:16.176	2026-12-24 11:23:16.176
cmy1h7frp000ru8v068u7r2wl	Seed Test 5	seedtest5@example.com	$2b$10$6Q9U1bSCrYBN029Tfxag/uKs99mNJLXCJYltanhC5xX/6d9r0ZAIS	\N	INR	2026-12-24 11:26:16.213	2026-12-24 11:26:16.213
cmy1h9l6j00006cv02fxffrka	Seed Test 6	seedtest6@example.com	$2b$10$SIShjoWdQU7MlgKeRS9BFeV9VqbnRRYxHpQgvr18CcdJRA5w4lQxq	\N	INR	2026-12-24 11:27:56.539	2026-12-24 11:27:56.539
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: spendwise_app
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
4f4b8442-e9fc-4770-87d5-8a0ef138e402	3a96498568c79e5bf8e52df96336ad97b4bfdcfcfa602426b1ebc60c409dc214	2026-12-11 16:21:34.839548+05:30	20261211105134_init	\N	\N	2026-12-11 16:21:34.754173+05:30	1
5b4ec4dc-c362-40cd-a0c3-9a5d03b33cd8	baaf179b05468f3c6380565f97af4cabef7c7129f3867f7422b271082f7fbd46	2026-12-11 16:45:37.54554+05:30	20261211164521	\N	\N	2026-12-11 16:45:37.490206+05:30	1
\.


--
-- Name: Account Account_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_pkey" PRIMARY KEY (id);


--
-- Name: Budget Budget_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Budget"
    ADD CONSTRAINT "Budget_pkey" PRIMARY KEY (id);


--
-- Name: Budget Budget_userId_month_key; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Budget"
    ADD CONSTRAINT "Budget_userId_month_key" UNIQUE ("userId", month);


--
-- Name: Category Category_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY (id);


--
-- Name: Transaction Transaction_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Transaction"
    ADD CONSTRAINT "Transaction_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Account_provider_providerAccountId_key; Type: INDEX; Schema: public; Owner: spendwise_app
--

CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON public."Account" USING btree (provider, "providerAccountId");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: spendwise_app
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: Account Account_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Budget Budget_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Budget"
    ADD CONSTRAINT "Budget_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Category Category_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Transaction Transaction_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Transaction"
    ADD CONSTRAINT "Transaction_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Transaction Transaction_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: spendwise_app
--

ALTER TABLE ONLY public."Transaction"
    ADD CONSTRAINT "Transaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict oRupdpCJNDr2D1tXPHPzUSFfcO6NxcGa1nRzxSu9qn7uBt1ll1IR6goF6vtTj5C

