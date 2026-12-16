--
-- PostgreSQL database dump
--

-- Dumped from database version 9.6.24
-- Dumped by pg_dump version 9.6.24

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: plpgsql; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS plpgsql WITH SCHEMA pg_catalog;


--
-- Name: EXTENSION plpgsql; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION plpgsql IS 'PL/pgSQL procedural language';


--
-- Name: adult_presence; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.adult_presence AS ENUM (
    'MANDATORY',
    'OPTIONAL',
    'NOT_ALLOWED'
);


--
-- Name: age_category; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.age_category AS ENUM (
    'BABY',
    'TODDLER',
    'PRIMARY',
    'TEEN',
    'JUNIOR',
    'ADULT',
    'SENIOR'
);


--
-- Name: event_audience; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.event_audience AS ENUM (
    'FAMILY',
    'KIDS',
    'ADULTS'
);


--
-- Name: event_format; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.event_format AS ENUM (
    'CONCERT',
    'THEATER',
    'SHOW',
    'STAND_UP_SHOW',
    'COURSE',
    'MASTER_CLASS_WORKSHOP',
    'LITERATURE_GATHERING',
    'LECTURE',
    'EXPO',
    'IN_DOOR_EXCURSION',
    'OUT_DOOR_EXCURSION',
    'HOLIDAY_CAMP',
    'MEETUP',
    'INTERACTIVE_ACTIVITY'
);


--
-- Name: language_level; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.language_level AS ENUM (
    'BASIC',
    'CONVERSATIONAL',
    'FLUENT',
    'NATIVE'
);


--
-- Name: payment_method; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_method AS ENUM (
    'CASH',
    'BANK_TRANSFER',
    'BANK_CARD',
    'ONLINE_BOOKING'
);


--
-- Name: payment_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status AS ENUM (
    'OPEN',
    'CANCELLED',
    'EXPIRED',
    'FAILED',
    'PENDING',
    'PAID',
    'PAIDOUT',
    'REFUNDED',
    'CHARGED_BACK'
);


--
-- Name: plan_unit; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.plan_unit AS ENUM (
    'DAY',
    'MONTH',
    'YEAR'
);


--
-- Name: price_per; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.price_per AS ENUM (
    'SESSION',
    'PACK',
    'WEEK',
    'MONTH',
    'TRIMESTER',
    'SEMESTER',
    'YEAR'
);


--
-- Name: reservation; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.reservation AS ENUM (
    'REQUIRED',
    'OPTIONAL',
    'NOT_POSSIBLE'
);


--
-- Name: review_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.review_status AS ENUM (
    '',
    'IN_REVIEW',
    'APPROVED',
    'DISAPPROVED'
);


--
-- Name: scheduling_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.scheduling_type AS ENUM (
    'SPECIFIC_DATES',
    'REGULAR',
    'EXHIBITION'
);


--
-- Name: ticket_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.ticket_status AS ENUM (
    'RESERVED',
    'CONFIRMED',
    'PAID',
    'CANCELED'
);


--
-- Name: url_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.url_type AS ENUM (
    'FACEBOOK',
    'TWITTER',
    'VKONTAKTE',
    'INSTAGRAM',
    'YOUTUBE',
    'GLOBE',
    'EXTERNAL_SIGNUP'
);


--
-- Name: day_part_calc(time without time zone); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.day_part_calc(startsat time without time zone) RETURNS integer
    LANGUAGE plpgsql STABLE
    AS $$ BEGIN
                    RETURN CASE
                        WHEN startsAt BETWEEN '00:00:00'::time AND '11:59:59'::time THEN 1
                        WHEN startsAt BETWEEN '12:00:00'::time AND '17:59:59'::time THEN 2
                        WHEN startsAt BETWEEN '18:00:00'::time AND '23:59:59'::time THEN 3
                    END;
                END $$;


--
-- Name: event_instance_day_part_calc_trigger(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.event_instance_day_part_calc_trigger() RETURNS trigger
    LANGUAGE plpgsql STABLE
    AS $$ BEGIN
                    NEW.day_part := day_part_calc(NEW.starts_at);
                    IF NEW.date IS NOT NULL THEN
                        SELECT c.week_day, c.week_number
                        INTO NEW.week_day, NEW.week_number
                        FROM calendar AS c
                        WHERE curr_date = NEW.date;
                    END IF;
                    RETURN NEW;
                END $$;


--
-- Name: events_lls_tsvector_trigger(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.events_lls_tsvector_trigger() RETURNS trigger
    LANGUAGE plpgsql STABLE
    AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$;


--
-- Name: get_repeats_for(bigint, date, date); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_repeats_for(eventinstanceid bigint, datefrom date, dateto date) RETURNS SETOF date
    LANGUAGE sql STABLE
    AS $$
                    SELECT COALESCE(ei.date, c.curr_date) AS calc_date
                    FROM event_instances AS ei
                    JOIN events AS e ON e.id = ei.event_id
                    LEFT JOIN calendar AS c ON (
                            ei.date IS NULL
                        AND c.week_day = ei.week_day
                        AND (ei.week_number IS NULL OR c.week_number = ei.week_number)
                        AND c.curr_date BETWEEN dateFrom AND dateTo
                        AND c.curr_date BETWEEN
                            COALESCE(e.date_from, '2010-01-01'::date) AND
                            COALESCE(e.date_to, '2100-01-01'::date)
                    )
                    WHERE ei.id = eventInstanceId
                    AND (
                        c.curr_date IS NOT NULL
                        OR (ei.date IS NOT NULL AND ei.date BETWEEN dateFrom AND dateTo)
                    )
                $$;


--
-- Name: locale_to_ts_lang(character); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.locale_to_ts_lang(locale_iso character) RETURNS regconfig
    LANGUAGE plpgsql IMMUTABLE
    AS $$
            BEGIN
                RETURN CASE
                    WHEN locale_iso = 'en' THEN 'english'
                    WHEN locale_iso = 'ru' THEN 'russian'
                    WHEN locale_iso = 'fr' THEN 'french'
                    WHEN locale_iso = 'de' THEN 'german'
                    WHEN locale_iso = 'da' THEN 'danish'
                    WHEN locale_iso = 'nl' THEN 'dutch'
                    WHEN locale_iso = 'fi' THEN 'finnish'
                    WHEN locale_iso = 'hu' THEN 'hungarian'
                    WHEN locale_iso = 'it' THEN 'italian'
                    WHEN locale_iso = 'no' THEN 'norwegian'
                    WHEN locale_iso = 'pt' THEN 'portuguese'
                    WHEN locale_iso = 'ro' THEN 'romanian'
                    WHEN locale_iso = 'es' THEN 'spanish'
                    WHEN locale_iso = 'sv' THEN 'swedish'
                    WHEN locale_iso = 'tr' THEN 'turkish'
                    ELSE 'english'
                END;
            END $$;


--
-- Name: organisers_lls_tsvector_trigger(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.organisers_lls_tsvector_trigger() RETURNS trigger
    LANGUAGE plpgsql STABLE
    AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$;


--
-- Name: places_lls_tsvector_trigger(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.places_lls_tsvector_trigger() RETURNS trigger
    LANGUAGE plpgsql STABLE
    AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$;


--
-- Name: tsvector_agg(tsvector, tsvector); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tsvector_agg(tsv1 tsvector, tsv2 tsvector) RETURNS tsvector
    LANGUAGE plpgsql IMMUTABLE
    AS $$
                BEGIN
                  RETURN coalesce(tsv1, '') || coalesce(tsv2, '');
                END;
                $$;


--
-- Name: tsvector_agg(tsvector); Type: AGGREGATE; Schema: public; Owner: -
--

CREATE AGGREGATE public.tsvector_agg(tsvector) (
    SFUNC = public.tsvector_agg,
    STYPE = tsvector,
    INITCOND = ''
);


SET default_tablespace = '';

SET default_with_oids = false;

--
-- Name: addresses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.addresses (
    id integer NOT NULL,
    city_id integer,
    address text NOT NULL,
    postal_code character varying(255),
    point point NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    google_place_id character varying(255),
    created_by integer,
    updated_by integer
);


--
-- Name: cities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cities (
    id integer NOT NULL,
    alias character varying(255),
    point point,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    title character varying(255) NOT NULL,
    zoom integer,
    country_id integer
);


--
-- Name: countries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.countries (
    id integer NOT NULL,
    iso character(2),
    locale character(2),
    currency_iso character(3),
    phone_code character varying(5),
    point point,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    title character varying(255) NOT NULL
);


--
-- Name: COLUMN countries.iso; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.countries.iso IS 'ISO 3166-1 alpha-2';


--
-- Name: COLUMN countries.locale; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.countries.locale IS 'Country official language id';


--
-- Name: COLUMN countries.currency_iso; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.countries.currency_iso IS 'Country official currency id';


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id integer NOT NULL,
    point point,
    address_id integer,
    organiser_id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    place_id integer
);


--
-- Name: organisers_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organisers_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    organiser_id integer NOT NULL,
    title character varying(255),
    description text,
    title_lexemes tsvector DEFAULT ''::tsvector NOT NULL,
    description_lexemes tsvector DEFAULT ''::tsvector NOT NULL
);


--
-- Name: places; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.places (
    id integer NOT NULL,
    contact_id integer,
    created_by integer NOT NULL,
    updated_by integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    address_id integer,
    status public.review_status,
    published boolean DEFAULT false NOT NULL,
    status_changed_by integer,
    status_changed_at timestamp(0) without time zone,
    published_by integer,
    published_at timestamp(0) without time zone
);


--
-- Name: COLUMN places.contact_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.places.contact_id IS 'Contact information';


--
-- Name: places_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.places_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    place_id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    title_lexemes tsvector DEFAULT ''::tsvector NOT NULL,
    description_lexemes tsvector DEFAULT ''::tsvector NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(255),
    interface_language character varying(255) DEFAULT 'en'::character varying NOT NULL,
    email character varying(255),
    password character varying(255),
    languages json,
    activated boolean DEFAULT false NOT NULL,
    remember_token character varying(100),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    sign_up_geo point,
    last_seen_geo point,
    sign_up_ip inet,
    last_seen_ip inet
);


--
-- Name: address_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.address_views AS
 WITH p AS (
         WITH p_lls AS (
                 SELECT places_lls.place_id,
                    jsonb_object_agg(places_lls.locale, places_lls.title) AS title
                   FROM public.places_lls
                  GROUP BY places_lls.place_id
                )
         SELECT p_1.address_id,
            jsonb_object_agg(p_lls.place_id, jsonb_build_object('id', p_lls.place_id, 'title', p_lls.title)) AS places
           FROM (public.places p_1
             JOIN p_lls ON ((p_lls.place_id = p_1.id)))
          GROUP BY p_1.address_id
        ), u AS (
         SELECT users.id,
            jsonb_build_object('name', users.name, 'email', users.email, 'interface_language', users.interface_language, 'languages', users.languages) AS usr
           FROM public.users
        ), o AS (
         WITH o_lls AS (
                 SELECT organisers_lls.organiser_id,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.title) AS title,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.description) AS description,
                    public.tsvector_agg(organisers_lls.title_lexemes) AS title_lexemes,
                    public.tsvector_agg(organisers_lls.description_lexemes) AS description_lexemes
                   FROM public.organisers_lls
                  GROUP BY organisers_lls.organiser_id
                )
         SELECT a_1.id AS address_id,
            jsonb_object_agg(DISTINCT (l.organiser_id)::character(1), jsonb_build_object('id', l.organiser_id, 'title', o_lls.title)) AS organisers
           FROM ((public.addresses a_1
             LEFT JOIN public.locations l ON ((l.address_id = a_1.id)))
             JOIN o_lls ON ((l.organiser_id = o_lls.organiser_id)))
          GROUP BY a_1.id
        )
 SELECT a.id,
    a.address,
    p.places,
    o.organisers,
    (a.created_at)::date AS created_at,
    a.created_by,
    a.city_id,
    cities.country_id,
    u.usr AS creator,
    c.usr AS editor
   FROM ((((((public.addresses a
     JOIN p ON ((p.address_id = a.id)))
     LEFT JOIN u u ON ((a.created_by = u.id)))
     LEFT JOIN u c ON ((a.updated_by = c.id)))
     LEFT JOIN o ON ((o.address_id = a.id)))
     LEFT JOIN public.cities ON ((cities.id = a.city_id)))
     LEFT JOIN public.countries ON ((countries.id = cities.country_id)));


--
-- Name: addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.addresses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.addresses_id_seq OWNED BY public.addresses.id;


--
-- Name: affiche_organiser; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiche_organiser (
    affiche_id integer NOT NULL,
    organiser_id integer NOT NULL
);


--
-- Name: affiche_place; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiche_place (
    affiche_id integer NOT NULL,
    place_id integer NOT NULL
);


--
-- Name: affiche_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiche_user (
    affiche_id integer NOT NULL,
    user_id integer NOT NULL
);


--
-- Name: affiches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affiches (
    id integer NOT NULL,
    alias character varying(255) NOT NULL,
    filter_string text,
    search_config jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    created_by integer NOT NULL,
    updated_by integer NOT NULL
);


--
-- Name: calendar; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calendar (
    curr_date date NOT NULL,
    week_day integer NOT NULL,
    week_number integer NOT NULL
);


--
-- Name: cities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cities_id_seq OWNED BY public.cities.id;


--
-- Name: clients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clients (
    id integer NOT NULL,
    organiser_id integer NOT NULL,
    user_id integer NOT NULL,
    form_data jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: clients_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.clients_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: clients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.clients_id_seq OWNED BY public.clients.id;


--
-- Name: contact_event; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_event (
    event_id integer NOT NULL,
    contact_id integer NOT NULL
);


--
-- Name: contacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contacts (
    id integer NOT NULL,
    title character varying(255),
    phones jsonb,
    emails jsonb,
    languages jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    organiser_id integer NOT NULL
);


--
-- Name: contacts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contacts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: contacts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contacts_id_seq OWNED BY public.contacts.id;


--
-- Name: countries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.countries_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: countries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.countries_id_seq OWNED BY public.countries.id;


--
-- Name: currencies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.currencies (
    iso character(3) NOT NULL,
    symbol character(1) NOT NULL,
    prepend boolean DEFAULT false
);


--
-- Name: COLUMN currencies.iso; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.currencies.iso IS 'ISO 4217';


--
-- Name: email_confirmations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_confirmations (
    id integer NOT NULL,
    user_id integer,
    email character varying(255) NOT NULL,
    confirmation_code character(4) NOT NULL,
    created_at timestamp(0) without time zone NOT NULL,
    data jsonb
);


--
-- Name: email_confirmations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.email_confirmations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: email_confirmations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.email_confirmations_id_seq OWNED BY public.email_confirmations.id;


--
-- Name: event_holiday_break; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_holiday_break (
    event_id integer NOT NULL,
    holiday_break_id integer NOT NULL
);


--
-- Name: event_instances; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_instances (
    id bigint NOT NULL,
    event_id integer NOT NULL,
    location_id integer,
    price_group_id integer,
    starts_at time(0) without time zone,
    duration smallint,
    date date,
    week_day smallint,
    week_number smallint,
    day_part integer DEFAULT 0
);


--
-- Name: COLUMN event_instances.duration; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.event_instances.duration IS 'In minutes';


--
-- Name: COLUMN event_instances.week_number; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.event_instances.week_number IS '1-5';


--
-- Name: event_media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_media (
    event_id integer NOT NULL,
    media_id integer NOT NULL
);


--
-- Name: event_tag; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_tag (
    event_id integer NOT NULL,
    tag_id integer NOT NULL
);


--
-- Name: events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.events (
    id integer NOT NULL,
    cover_media_id integer,
    date_from date,
    date_to date,
    age_from double precision,
    age_to double precision,
    is_free_event boolean DEFAULT false NOT NULL,
    age_categories jsonb,
    languages jsonb,
    published boolean DEFAULT false NOT NULL,
    approved boolean DEFAULT false NOT NULL,
    organiser_id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    created_by integer NOT NULL,
    updated_by integer NOT NULL,
    metadata jsonb,
    audience public.event_audience,
    adult_presence public.adult_presence,
    scheduling_type public.scheduling_type,
    status public.review_status,
    status_changed_by integer,
    status_changed_at timestamp(0) without time zone,
    format_id integer,
    slug character varying(255)
);


--
-- Name: events_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.events_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    event_id integer NOT NULL,
    title character varying(255),
    description text,
    lexemes tsvector,
    pricing_comment text,
    title_lexemes tsvector DEFAULT ''::tsvector NOT NULL,
    description_lexemes tsvector DEFAULT ''::tsvector NOT NULL
);


--
-- Name: holiday_breaks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.holiday_breaks (
    id integer NOT NULL,
    from_date date NOT NULL,
    to_date date NOT NULL,
    organiser_id integer,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.media (
    id integer NOT NULL,
    model_type character varying(255) NOT NULL,
    model_id bigint NOT NULL,
    collection_name character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    file_name character varying(255) NOT NULL,
    mime_type character varying(255),
    disk character varying(255) NOT NULL,
    size integer NOT NULL,
    manipulations json NOT NULL,
    custom_properties json NOT NULL,
    order_column integer,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    responsive_images jsonb
);


--
-- Name: organisers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organisers (
    id integer NOT NULL,
    name character varying(255),
    slug character varying(255),
    created_by integer NOT NULL,
    updated_by integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    alias text,
    activity_types jsonb,
    languages jsonb,
    cover_media_id integer,
    published boolean DEFAULT false NOT NULL,
    status public.review_status,
    demo_lang character(2),
    status_changed_by integer,
    status_changed_at timestamp(0) without time zone
);


--
-- Name: price_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_categories (
    id integer NOT NULL,
    organiser_id integer,
    age_from smallint,
    age_to smallint,
    age_categories jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: price_categories_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_categories_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    price_category_id integer NOT NULL,
    title character varying(255),
    description text
);


--
-- Name: prices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prices (
    id integer NOT NULL,
    price_category_id integer,
    price_group_id integer NOT NULL,
    currency_iso character(3),
    amount double precision,
    per public.price_per
);


--
-- Name: tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags (
    id integer NOT NULL,
    published boolean DEFAULT false NOT NULL,
    _lft integer DEFAULT 0 NOT NULL,
    _rgt integer DEFAULT 0 NOT NULL,
    parent_id integer,
    published_by integer,
    published_at timestamp(0) without time zone
);


--
-- Name: tags_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    tag_id integer NOT NULL,
    title character varying(255) NOT NULL
);


--
-- Name: votes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.votes (
    id bigint NOT NULL,
    voteable_id integer NOT NULL,
    voteable_type character varying(255) NOT NULL,
    user_id integer NOT NULL,
    vote smallint NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: event_instance_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.event_instance_views AS
 WITH lls AS (
         SELECT events_lls.event_id,
            jsonb_object_agg(events_lls.locale, events_lls.title) AS title,
            jsonb_object_agg(events_lls.locale, events_lls.description) AS description
           FROM public.events_lls
          GROUP BY events_lls.event_id
        ), m AS (
         SELECT event_media.event_id,
            (('/'::text || concat_ws('/'::text, media.disk, media.model_type, media.model_id, media.id, 'conversions')) || '{{size}}.jpg'::text) AS cover
           FROM ((public.media
             JOIN public.event_media ON ((media.id = event_media.media_id)))
             JOIN public.events ON ((events.id = event_media.event_id)))
          WHERE (media.id = events.cover_media_id)
        ), t AS (
         WITH t_lls AS (
                 SELECT tags_lls.tag_id,
                    jsonb_object_agg(tags_lls.locale, tags_lls.title) AS title
                   FROM public.tags_lls
                  GROUP BY tags_lls.tag_id
                )
         SELECT event_tag.event_id,
            jsonb_object_agg(tags.id, jsonb_build_object('title', t_lls.title)) AS tags
           FROM ((public.tags
             JOIN public.event_tag ON ((tags.id = event_tag.tag_id)))
             JOIN t_lls ON ((tags.id = t_lls.tag_id)))
          GROUP BY event_tag.event_id
        ), p AS (
         WITH p_lls AS (
                 SELECT price_categories_lls.price_category_id,
                    jsonb_object_agg(price_categories_lls.locale, price_categories_lls.title) AS title
                   FROM public.price_categories_lls
                  GROUP BY price_categories_lls.price_category_id
                )
         SELECT prices.price_group_id,
            jsonb_object_agg(prices.id, jsonb_build_object('currency', jsonb_build_object('iso', prices.currency_iso, 'symbol', currencies.symbol, 'prepend', currencies.prepend), 'amount', prices.amount, 'per', prices.per, 'price_category_id', price_categories.id, 'title', p_lls.title)) AS prices
           FROM (((public.prices
             LEFT JOIN public.price_categories ON ((prices.price_category_id = price_categories.id)))
             LEFT JOIN p_lls ON ((price_categories.id = p_lls.price_category_id)))
             LEFT JOIN public.currencies ON ((currencies.iso = prices.currency_iso)))
          GROUP BY prices.price_group_id
        ), r AS (
         SELECT avg(votes.vote) AS rating,
            votes.voteable_id AS event_id
           FROM public.votes
          WHERE ((votes.voteable_id IS NOT NULL) AND ((votes.voteable_type)::text = 'events'::text))
          GROUP BY votes.voteable_id
        ), hb AS (
         SELECT ehb.event_id,
            array_agg(daterange(hb_1.from_date, ((hb_1.to_date + '1 day'::interval))::date)) AS breaks
           FROM (public.event_holiday_break ehb
             JOIN public.holiday_breaks hb_1 ON ((ehb.holiday_break_id = hb_1.id)))
          GROUP BY ehb.event_id
        )
 SELECT ei.id AS event_instance_id,
    e.id AS event_id,
    e.slug,
    lls.title,
    lls.description,
    e.date_from,
    e.date_to,
    ei.starts_at,
    ei.duration,
    ei.date,
    ei.day_part,
    ei.week_day,
    ei.week_number,
    e.format_id,
    e.age_categories,
    e.age_from,
    e.age_to,
    COALESCE(e.languages, '[]'::jsonb) AS languages,
    e.scheduling_type,
    e.adult_presence,
    a.address,
    a.point[0] AS lat,
    a.point[1] AS lng,
    e.published,
    e.status,
    m.cover,
    t.tags,
    e.is_free_event,
    p.prices,
    places.id AS place_id,
    ct.id AS city_id,
    ct.alias AS city_alias,
    a.postal_code,
    r.rating,
    e.organiser_id,
    ei.location_id,
    o.demo_lang,
    hb.breaks
   FROM ((((((((((((public.event_instances ei
     JOIN public.events e ON ((e.id = ei.event_id)))
     JOIN public.locations l ON ((l.id = ei.location_id)))
     JOIN public.addresses a ON ((a.id = l.address_id)))
     JOIN public.organisers o ON ((o.id = e.organiser_id)))
     JOIN lls ON ((lls.event_id = e.id)))
     JOIN m ON ((m.event_id = e.id)))
     JOIN t ON ((t.event_id = e.id)))
     LEFT JOIN public.cities ct ON ((ct.id = a.city_id)))
     LEFT JOIN hb ON ((hb.event_id = ei.event_id)))
     LEFT JOIN public.places ON ((places.id = l.place_id)))
     LEFT JOIN p ON ((p.price_group_id = ei.price_group_id)))
     LEFT JOIN r ON ((r.event_id = e.id)));


--
-- Name: event_instances_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.event_instances_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: event_instances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.event_instances_id_seq OWNED BY public.event_instances.id;


--
-- Name: event_url; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_url (
    url_id integer NOT NULL,
    event_id integer NOT NULL
);


--
-- Name: event_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.event_views AS
SELECT
    NULL::integer AS id,
    NULL::character varying(255) AS slug,
    NULL::jsonb AS title,
    NULL::jsonb AS description,
    NULL::integer AS organiser_id,
    NULL::jsonb AS organiser,
    NULL::jsonb AS cities,
    NULL::jsonb AS countries,
    NULL::jsonb AS holiday_breaks,
    NULL::date AS date_from,
    NULL::date AS date_min,
    NULL::date AS date_to,
    NULL::date AS date_max,
    NULL::integer AS format_id,
    NULL::jsonb AS age_categories,
    NULL::double precision AS age_from,
    NULL::double precision AS age_to,
    NULL::jsonb AS languages,
    NULL::public.scheduling_type AS scheduling_type,
    NULL::public.adult_presence AS adult_presence,
    NULL::boolean AS published,
    NULL::public.review_status AS status,
    NULL::text AS cover,
    NULL::jsonb AS tags,
    NULL::boolean AS is_free_event,
    NULL::timestamp(0) without time zone AS created_at,
    NULL::integer AS created_by,
    NULL::timestamp(0) without time zone AS updated_at,
    NULL::integer AS updated_by,
    NULL::jsonb AS creator,
    NULL::jsonb AS editor,
    NULL::tsvector AS _txsearch,
    NULL::numeric AS rating,
    NULL::character(2) AS demo_lang;


--
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- Name: events_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.events_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: events_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.events_lls_id_seq OWNED BY public.events_lls.id;


--
-- Name: external_organiser_calendars; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.external_organiser_calendars (
    calendar_id uuid NOT NULL,
    organiser_id integer NOT NULL,
    external_id character varying(255) NOT NULL,
    options jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: filter_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.filter_subscriptions (
    id integer NOT NULL,
    created_by integer,
    updated_by integer,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    url_params jsonb
);


--
-- Name: filter_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.filter_subscriptions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: filter_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.filter_subscriptions_id_seq OWNED BY public.filter_subscriptions.id;


--
-- Name: form_ticket_config; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.form_ticket_config (
    form_id integer NOT NULL,
    ticket_config_id integer NOT NULL
);


--
-- Name: formats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.formats (
    id integer NOT NULL,
    published boolean DEFAULT true NOT NULL,
    _lft integer DEFAULT 0 NOT NULL,
    _rgt integer DEFAULT 0 NOT NULL,
    parent_id integer,
    enum_format public.event_format
);


--
-- Name: formats_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.formats_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: formats_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.formats_id_seq OWNED BY public.formats.id;


--
-- Name: formats_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.formats_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    format_id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text
);


--
-- Name: formats_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.formats_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: formats_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.formats_lls_id_seq OWNED BY public.formats_lls.id;


--
-- Name: forms; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.forms (
    id integer NOT NULL,
    organiser_id integer NOT NULL,
    file_media_id integer,
    title character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    created_by integer NOT NULL,
    updated_by integer NOT NULL,
    deleted_by integer,
    json_schema jsonb,
    ui_schema jsonb,
    data jsonb,
    lang character(2),
    organiser_email_tmpl text,
    client_email_tmpl text,
    deleted_at timestamp(0) without time zone
);


--
-- Name: forms_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.forms_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: forms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.forms_id_seq OWNED BY public.forms.id;


--
-- Name: gates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gates (
    id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: gates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gates_id_seq OWNED BY public.gates.id;


--
-- Name: holiday_breaks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.holiday_breaks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: holiday_breaks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.holiday_breaks_id_seq OWNED BY public.holiday_breaks.id;


--
-- Name: holiday_breaks_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.holiday_breaks_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    holiday_break_id integer NOT NULL,
    title character varying(255) NOT NULL
);


--
-- Name: holiday_breaks_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.holiday_breaks_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: holiday_breaks_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.holiday_breaks_lls_id_seq OWNED BY public.holiday_breaks_lls.id;


--
-- Name: located_event_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.located_event_views AS
 WITH p AS (
         WITH pl_lls AS (
                 SELECT places_lls.place_id,
                    jsonb_object_agg(places_lls.locale, places_lls.title) AS title,
                    jsonb_object_agg(places_lls.locale, places_lls.description) AS description
                   FROM public.places_lls
                  GROUP BY places_lls.place_id
                )
         SELECT p_1.id AS place_id,
            jsonb_build_object('id', p_1.id, 'title', pl_lls.title, 'description', pl_lls.description) AS place
           FROM (public.places p_1
             LEFT JOIN pl_lls ON ((pl_lls.place_id = p_1.id)))
        )
 SELECT DISTINCT l.id AS location_id,
    p.place,
    a.address,
    a.point[0] AS lat,
    a.point[1] AS lng,
    ev.id AS event_id,
    ev.slug,
    ev.title,
    ev.description,
    ev.organiser_id,
    ev.organiser,
    ev.cities,
    ev.countries,
    ev.holiday_breaks,
    ev.date_from,
    ev.date_min,
    ev.date_to,
    ev.date_max,
    ev.format_id,
    ev.age_categories,
    ev.age_from,
    ev.age_to,
    ev.languages,
    ev.scheduling_type,
    ev.adult_presence,
    ev.published,
    ev.status,
    ev.cover,
    ev.tags,
    ev.is_free_event,
    ev.created_at,
    ev.created_by,
    ev.updated_at,
    ev.updated_by,
    ev.creator,
    ev.editor,
    ev.rating,
    ev._txsearch,
    ev.demo_lang
   FROM ((((public.event_views ev
     JOIN public.event_instances ei ON ((ev.id = ei.event_id)))
     LEFT JOIN public.locations l ON ((l.id = ei.location_id)))
     LEFT JOIN public.addresses a ON ((a.id = l.address_id)))
     LEFT JOIN p ON ((p.place_id = l.place_id)));


--
-- Name: location_payment_option; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.location_payment_option (
    payment_option_id integer NOT NULL,
    location_id integer NOT NULL
);


--
-- Name: locations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.locations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: locations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.locations_id_seq OWNED BY public.locations.id;


--
-- Name: locations_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    location_id integer NOT NULL,
    title character varying(255),
    description text
);


--
-- Name: locations_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.locations_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: locations_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.locations_lls_id_seq OWNED BY public.locations_lls.id;


--
-- Name: media_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.media_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: media_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.media_id_seq OWNED BY public.media.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: oauth_identities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.oauth_identities (
    id integer NOT NULL,
    user_id integer NOT NULL,
    provider_user_id character varying(255) NOT NULL,
    provider character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: oauth_identities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.oauth_identities_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: oauth_identities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.oauth_identities_id_seq OWNED BY public.oauth_identities.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id uuid NOT NULL,
    product_id character varying(255),
    payment_id character varying(255),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    payment_status public.payment_status,
    plan_id integer NOT NULL,
    payed_by integer
);


--
-- Name: organiser_calendars; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organiser_calendars (
    id uuid NOT NULL,
    organiser_id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    created_by integer NOT NULL,
    updated_by integer NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    enabled_at timestamp(0) without time zone,
    seconds_left integer
);


--
-- Name: organiser_entities_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.organiser_entities_views AS
SELECT
    NULL::integer AS organiser_id,
    NULL::jsonb AS formats,
    NULL::jsonb AS scheduling_type,
    NULL::jsonb AS languages,
    NULL::jsonb AS age_categories,
    NULL::jsonb AS tags,
    NULL::jsonb AS holiday_breaks;


--
-- Name: organiser_follower; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organiser_follower (
    organiser_id integer NOT NULL,
    user_id integer NOT NULL
);


--
-- Name: organiser_media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organiser_media (
    organiser_id integer NOT NULL,
    media_id integer NOT NULL
);


--
-- Name: organiser_tag; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organiser_tag (
    organiser_id integer NOT NULL,
    tag_id integer NOT NULL
);


--
-- Name: organiser_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organiser_user (
    organiser_id integer NOT NULL,
    user_id integer NOT NULL,
    chosen boolean DEFAULT false NOT NULL
);


--
-- Name: organiser_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.organiser_views AS
 WITH lls AS (
         SELECT organisers_lls.organiser_id,
            jsonb_object_agg(organisers_lls.locale, organisers_lls.title) AS title,
            jsonb_object_agg(organisers_lls.locale, organisers_lls.description) AS description,
            public.tsvector_agg(organisers_lls.title_lexemes) AS title_lexemes,
            public.tsvector_agg(organisers_lls.description_lexemes) AS description_lexemes
           FROM public.organisers_lls
          GROUP BY organisers_lls.organiser_id
        ), m AS (
         SELECT organiser_media.organiser_id,
            (('/'::text || concat_ws('/'::text, media.disk, media.model_type, media.model_id, media.id, 'conversions')) || '{{size}}.jpg'::text) AS cover
           FROM ((public.media
             JOIN public.organiser_media ON ((media.id = organiser_media.media_id)))
             JOIN public.organisers ON ((organisers.id = organiser_media.organiser_id)))
          WHERE (media.id = organisers.cover_media_id)
        ), t AS (
         WITH t_lls AS (
                 SELECT tags_lls.tag_id,
                    jsonb_object_agg(tags_lls.locale, tags_lls.title) AS title
                   FROM public.tags_lls
                  GROUP BY tags_lls.tag_id
                )
         SELECT organiser_tag.organiser_id,
            jsonb_object_agg(tags.id, jsonb_build_object('title', t_lls.title)) AS tags
           FROM ((public.tags
             JOIN public.organiser_tag ON ((tags.id = organiser_tag.tag_id)))
             JOIN t_lls ON ((tags.id = t_lls.tag_id)))
          GROUP BY organiser_tag.organiser_id
        ), l AS (
         SELECT o_1.id AS organiser_id,
            jsonb_object_agg(DISTINCT ct.id, ct.title) AS cities,
            jsonb_object_agg(DISTINCT cn.id, cn.title) AS countries
           FROM ((((((public.organisers o_1
             JOIN public.events e_1 ON ((e_1.organiser_id = o_1.id)))
             JOIN public.event_instances ei ON ((ei.event_id = e_1.id)))
             JOIN public.locations l_1 ON ((l_1.id = ei.location_id)))
             JOIN public.addresses a ON ((a.id = l_1.address_id)))
             JOIN public.cities ct ON ((ct.id = a.city_id)))
             JOIN public.countries cn ON ((cn.id = ct.country_id)))
          GROUP BY o_1.id
        ), r AS (
         SELECT avg(votes.vote) AS rating,
            votes.voteable_id AS organiser_id
           FROM public.votes
          WHERE ((votes.voteable_id IS NOT NULL) AND ((votes.voteable_type)::text = 'organisers'::text))
          GROUP BY votes.voteable_id
        ), u AS (
         SELECT users.id,
            jsonb_build_object('name', users.name, 'email', users.email, 'interface_language', users.interface_language, 'languages', users.languages) AS usr
           FROM public.users
        ), us AS (
         SELECT o_1.id AS organiser_id,
            COALESCE(jsonb_object_agg(u_1.id, u_1.usr) FILTER (WHERE (u_1.id IS NOT NULL)), '{}'::jsonb) AS usrs
           FROM ((public.organisers o_1
             LEFT JOIN public.organiser_user ou ON ((ou.organiser_id = o_1.id)))
             LEFT JOIN u u_1 ON ((u_1.id = ou.user_id)))
          GROUP BY o_1.id
        ), e AS (
         SELECT events.organiser_id,
            (events.organiser_id IS NOT NULL) AS has_events
           FROM public.events
          GROUP BY events.organiser_id
        ), cnt AS (
         SELECT events.organiser_id,
            count(events.id) AS cnt
           FROM public.events
          GROUP BY events.organiser_id
        )
 SELECT o.id,
    lls.title,
    lls.description,
    us.usrs AS users,
    COALESCE(cnt.cnt, (0)::bigint) AS events_count,
    (e.organiser_id IS NOT NULL) AS has_events,
    l.cities,
    l.countries,
    m.cover,
    t.tags,
    o.created_at,
    o.created_by,
    o.updated_at,
    o.updated_by,
    o.alias,
    o.languages,
    o.status,
    o.published,
    u.usr AS creator,
    c.usr AS editor,
    r.rating
   FROM ((((((((((public.organisers o
     LEFT JOIN cnt ON ((cnt.organiser_id = o.id)))
     LEFT JOIN lls ON ((lls.organiser_id = o.id)))
     LEFT JOIN u u ON ((o.created_by = u.id)))
     LEFT JOIN e ON ((e.organiser_id = o.id)))
     LEFT JOIN us ON ((us.organiser_id = o.id)))
     LEFT JOIN m ON ((m.organiser_id = o.id)))
     LEFT JOIN t ON ((t.organiser_id = o.id)))
     LEFT JOIN u c ON ((o.updated_by = c.id)))
     LEFT JOIN l ON ((l.organiser_id = o.id)))
     LEFT JOIN r ON ((r.organiser_id = o.id)));


--
-- Name: organisers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.organisers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: organisers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.organisers_id_seq OWNED BY public.organisers.id;


--
-- Name: organisers_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.organisers_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: organisers_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.organisers_lls_id_seq OWNED BY public.organisers_lls.id;


--
-- Name: password_resets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_resets (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


--
-- Name: payment_options; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_options (
    id integer NOT NULL,
    organiser_id integer NOT NULL,
    payment_method public.payment_method,
    url character varying(500)
);


--
-- Name: payment_options_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_options_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_options_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_options_id_seq OWNED BY public.payment_options.id;


--
-- Name: payment_options_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_options_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    payment_option_id integer NOT NULL,
    title character varying(255),
    details text
);


--
-- Name: payment_options_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_options_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_options_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_options_lls_id_seq OWNED BY public.payment_options_lls.id;


--
-- Name: place_memberships; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.place_memberships (
    id integer NOT NULL,
    place_id integer NOT NULL
);


--
-- Name: place_memberships_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.place_memberships_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: place_memberships_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.place_memberships_id_seq OWNED BY public.place_memberships.id;


--
-- Name: place_memberships_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.place_memberships_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    place_membership_id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text
);


--
-- Name: place_memberships_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.place_memberships_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: place_memberships_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.place_memberships_lls_id_seq OWNED BY public.place_memberships_lls.id;


--
-- Name: place_views; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.place_views AS
 WITH lls AS (
         SELECT places_lls.place_id,
            jsonb_object_agg(places_lls.locale, places_lls.title) AS title
           FROM public.places_lls
          GROUP BY places_lls.place_id
        ), u AS (
         SELECT users.id,
            jsonb_build_object('name', users.name, 'email', users.email, 'interface_language', users.interface_language, 'languages', users.languages) AS usr
           FROM public.users
        ), a AS (
         SELECT addresses_1.id AS address_id,
            row_to_json(addresses_1.*) AS address
           FROM public.addresses addresses_1
        ), o AS (
         WITH o_lls AS (
                 SELECT organisers_lls.organiser_id,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.title) AS title,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.description) AS description,
                    public.tsvector_agg(organisers_lls.title_lexemes) AS title_lexemes,
                    public.tsvector_agg(organisers_lls.description_lexemes) AS description_lexemes
                   FROM public.organisers_lls
                  GROUP BY organisers_lls.organiser_id
                )
         SELECT p_1.id AS place_id,
            jsonb_object_agg(DISTINCT l.organiser_id, jsonb_build_object('id', l.organiser_id, 'title', o_lls.title)) AS organisers
           FROM (((public.places p_1
             JOIN public.addresses a_1 ON ((p_1.address_id = a_1.id)))
             JOIN public.locations l ON ((l.address_id = a_1.id)))
             JOIN o_lls ON ((l.organiser_id = o_lls.organiser_id)))
          GROUP BY p_1.id
        )
 SELECT DISTINCT ON (p.id) p.id,
    addresses.address,
    addresses.point,
    lls.title,
    o.organisers,
    (p.created_at)::date AS created_at,
    p.created_by,
    p.status_changed_at,
    addresses.city_id,
    cities.country_id,
    p.published,
    p.status,
    u.usr AS creator,
    c.usr AS editor,
    s.usr AS status_changer
   FROM (((((((((public.places p
     LEFT JOIN lls ON ((lls.place_id = p.id)))
     LEFT JOIN a ON ((p.address_id = a.address_id)))
     LEFT JOIN u u ON ((p.created_by = u.id)))
     LEFT JOIN u c ON ((p.updated_by = c.id)))
     LEFT JOIN u s ON ((p.status_changed_by = c.id)))
     LEFT JOIN o ON ((o.place_id = p.id)))
     LEFT JOIN public.addresses ON ((p.address_id = addresses.id)))
     LEFT JOIN public.cities ON ((cities.id = addresses.city_id)))
     LEFT JOIN public.countries ON ((countries.id = cities.country_id)));


--
-- Name: places_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.places_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: places_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.places_id_seq OWNED BY public.places.id;


--
-- Name: places_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.places_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: places_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.places_lls_id_seq OWNED BY public.places_lls.id;


--
-- Name: plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.plans (
    id integer NOT NULL,
    duration integer DEFAULT 1 NOT NULL,
    cost integer,
    starts_at timestamp(0) without time zone NOT NULL,
    ends_at timestamp(0) without time zone NOT NULL,
    published boolean NOT NULL,
    ordering integer DEFAULT 0 NOT NULL,
    state smallint DEFAULT '1'::smallint NOT NULL,
    locale character(5) NOT NULL,
    currency_iso character(3) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    unit public.plan_unit
);


--
-- Name: plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.plans_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.plans_id_seq OWNED BY public.plans.id;


--
-- Name: plans_lls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.plans_lls (
    id integer NOT NULL,
    locale character(2) NOT NULL,
    plan_id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text NOT NULL
);


--
-- Name: plans_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.plans_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: plans_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.plans_lls_id_seq OWNED BY public.plans_lls.id;


--
-- Name: price_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.price_categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: price_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.price_categories_id_seq OWNED BY public.price_categories.id;


--
-- Name: price_categories_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.price_categories_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: price_categories_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.price_categories_lls_id_seq OWNED BY public.price_categories_lls.id;


--
-- Name: price_groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_groups (
    id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: price_groups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.price_groups_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: price_groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.price_groups_id_seq OWNED BY public.price_groups.id;


--
-- Name: prices_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prices_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prices_id_seq OWNED BY public.prices.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: products_llc; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products_llc (
    id integer NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: products_llc_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_llc_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_llc_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_llc_id_seq OWNED BY public.products_llc.id;


--
-- Name: regions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.regions (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    country_id integer,
    point point,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: regions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.regions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: regions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.regions_id_seq OWNED BY public.regions.id;


--
-- Name: role_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_user (
    user_id integer NOT NULL,
    role_id integer NOT NULL
);


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    display_name character varying(255),
    description character varying(255),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: tags_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tags_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tags_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tags_id_seq OWNED BY public.tags.id;


--
-- Name: tags_lls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tags_lls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tags_lls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tags_lls_id_seq OWNED BY public.tags_lls.id;


--
-- Name: ticket_configs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_configs (
    id integer NOT NULL,
    event_id integer NOT NULL,
    location_id integer NOT NULL,
    organiser_id integer NOT NULL,
    capacity integer,
    date date NOT NULL,
    starts_at character varying(255),
    duration integer,
    enabled boolean DEFAULT false NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


--
-- Name: ticket_configs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ticket_configs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ticket_configs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ticket_configs_id_seq OWNED BY public.ticket_configs.id;


--
-- Name: tickets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tickets (
    id integer NOT NULL,
    ticket_config_id integer NOT NULL,
    user_id integer NOT NULL,
    message text,
    price integer,
    price_currency character(3),
    form_data jsonb,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    price_per public.price_per,
    status public.ticket_status DEFAULT 'RESERVED'::public.ticket_status,
    client_id integer,
    form_language character(2)
);


--
-- Name: tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tickets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tickets_id_seq OWNED BY public.tickets.id;


--
-- Name: urls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.urls (
    id integer NOT NULL,
    title character varying(255),
    url character varying(500) NOT NULL,
    organiser_id integer NOT NULL,
    type public.url_type
);


--
-- Name: urls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.urls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: urls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.urls_id_seq OWNED BY public.urls.id;


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: video_urls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.video_urls (
    id integer NOT NULL,
    title character varying(255),
    url character varying(500) NOT NULL,
    organiser_id integer NOT NULL
);


--
-- Name: video_urls_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.video_urls_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: video_urls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.video_urls_id_seq OWNED BY public.video_urls.id;


--
-- Name: votes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.votes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: votes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.votes_id_seq OWNED BY public.votes.id;


--
-- Name: addresses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses ALTER COLUMN id SET DEFAULT nextval('public.addresses_id_seq'::regclass);


--
-- Name: cities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities ALTER COLUMN id SET DEFAULT nextval('public.cities_id_seq'::regclass);


--
-- Name: clients id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients ALTER COLUMN id SET DEFAULT nextval('public.clients_id_seq'::regclass);


--
-- Name: contacts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts ALTER COLUMN id SET DEFAULT nextval('public.contacts_id_seq'::regclass);


--
-- Name: countries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries ALTER COLUMN id SET DEFAULT nextval('public.countries_id_seq'::regclass);


--
-- Name: email_confirmations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_confirmations ALTER COLUMN id SET DEFAULT nextval('public.email_confirmations_id_seq'::regclass);


--
-- Name: event_instances id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_instances ALTER COLUMN id SET DEFAULT nextval('public.event_instances_id_seq'::regclass);


--
-- Name: events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- Name: events_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events_lls ALTER COLUMN id SET DEFAULT nextval('public.events_lls_id_seq'::regclass);


--
-- Name: filter_subscriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.filter_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.filter_subscriptions_id_seq'::regclass);


--
-- Name: formats id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats ALTER COLUMN id SET DEFAULT nextval('public.formats_id_seq'::regclass);


--
-- Name: formats_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats_lls ALTER COLUMN id SET DEFAULT nextval('public.formats_lls_id_seq'::regclass);


--
-- Name: forms id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.forms ALTER COLUMN id SET DEFAULT nextval('public.forms_id_seq'::regclass);


--
-- Name: gates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gates ALTER COLUMN id SET DEFAULT nextval('public.gates_id_seq'::regclass);


--
-- Name: holiday_breaks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks ALTER COLUMN id SET DEFAULT nextval('public.holiday_breaks_id_seq'::regclass);


--
-- Name: holiday_breaks_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks_lls ALTER COLUMN id SET DEFAULT nextval('public.holiday_breaks_lls_id_seq'::regclass);


--
-- Name: locations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations ALTER COLUMN id SET DEFAULT nextval('public.locations_id_seq'::regclass);


--
-- Name: locations_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations_lls ALTER COLUMN id SET DEFAULT nextval('public.locations_lls_id_seq'::regclass);


--
-- Name: media id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media ALTER COLUMN id SET DEFAULT nextval('public.media_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: oauth_identities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.oauth_identities ALTER COLUMN id SET DEFAULT nextval('public.oauth_identities_id_seq'::regclass);


--
-- Name: organisers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers ALTER COLUMN id SET DEFAULT nextval('public.organisers_id_seq'::regclass);


--
-- Name: organisers_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers_lls ALTER COLUMN id SET DEFAULT nextval('public.organisers_lls_id_seq'::regclass);


--
-- Name: payment_options id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options ALTER COLUMN id SET DEFAULT nextval('public.payment_options_id_seq'::regclass);


--
-- Name: payment_options_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options_lls ALTER COLUMN id SET DEFAULT nextval('public.payment_options_lls_id_seq'::regclass);


--
-- Name: place_memberships id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships ALTER COLUMN id SET DEFAULT nextval('public.place_memberships_id_seq'::regclass);


--
-- Name: place_memberships_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships_lls ALTER COLUMN id SET DEFAULT nextval('public.place_memberships_lls_id_seq'::regclass);


--
-- Name: places id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places ALTER COLUMN id SET DEFAULT nextval('public.places_id_seq'::regclass);


--
-- Name: places_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places_lls ALTER COLUMN id SET DEFAULT nextval('public.places_lls_id_seq'::regclass);


--
-- Name: plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans ALTER COLUMN id SET DEFAULT nextval('public.plans_id_seq'::regclass);


--
-- Name: plans_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans_lls ALTER COLUMN id SET DEFAULT nextval('public.plans_lls_id_seq'::regclass);


--
-- Name: price_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories ALTER COLUMN id SET DEFAULT nextval('public.price_categories_id_seq'::regclass);


--
-- Name: price_categories_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories_lls ALTER COLUMN id SET DEFAULT nextval('public.price_categories_lls_id_seq'::regclass);


--
-- Name: price_groups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_groups ALTER COLUMN id SET DEFAULT nextval('public.price_groups_id_seq'::regclass);


--
-- Name: prices id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prices ALTER COLUMN id SET DEFAULT nextval('public.prices_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: products_llc id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products_llc ALTER COLUMN id SET DEFAULT nextval('public.products_llc_id_seq'::regclass);


--
-- Name: regions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regions ALTER COLUMN id SET DEFAULT nextval('public.regions_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: tags id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags ALTER COLUMN id SET DEFAULT nextval('public.tags_id_seq'::regclass);


--
-- Name: tags_lls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags_lls ALTER COLUMN id SET DEFAULT nextval('public.tags_lls_id_seq'::regclass);


--
-- Name: ticket_configs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_configs ALTER COLUMN id SET DEFAULT nextval('public.ticket_configs_id_seq'::regclass);


--
-- Name: tickets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets ALTER COLUMN id SET DEFAULT nextval('public.tickets_id_seq'::regclass);


--
-- Name: urls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.urls ALTER COLUMN id SET DEFAULT nextval('public.urls_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: video_urls id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.video_urls ALTER COLUMN id SET DEFAULT nextval('public.video_urls_id_seq'::regclass);


--
-- Name: votes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.votes ALTER COLUMN id SET DEFAULT nextval('public.votes_id_seq'::regclass);


--
-- Name: addresses addresses_google_place_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_google_place_id_unique UNIQUE (google_place_id);


--
-- Name: addresses addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);


--
-- Name: affiche_organiser affiche_organiser_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_organiser
    ADD CONSTRAINT affiche_organiser_pkey PRIMARY KEY (affiche_id, organiser_id);


--
-- Name: affiche_place affiche_place_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_place
    ADD CONSTRAINT affiche_place_pkey PRIMARY KEY (affiche_id, place_id);


--
-- Name: affiche_user affiche_user_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_user
    ADD CONSTRAINT affiche_user_pkey PRIMARY KEY (affiche_id, user_id);


--
-- Name: affiches affiches_alias_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiches
    ADD CONSTRAINT affiches_alias_unique UNIQUE (alias);


--
-- Name: affiches affiches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiches
    ADD CONSTRAINT affiches_pkey PRIMARY KEY (id);


--
-- Name: calendar calendar_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendar
    ADD CONSTRAINT calendar_pkey PRIMARY KEY (curr_date);


--
-- Name: cities cities_alias_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_alias_unique UNIQUE (alias);


--
-- Name: cities cities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_pkey PRIMARY KEY (id);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: contact_event contact_event_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_event
    ADD CONSTRAINT contact_event_pkey PRIMARY KEY (event_id, contact_id);


--
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (id);


--
-- Name: countries countries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_pkey PRIMARY KEY (id);


--
-- Name: currencies currencies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.currencies
    ADD CONSTRAINT currencies_pkey PRIMARY KEY (iso);


--
-- Name: email_confirmations email_confirmations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_confirmations
    ADD CONSTRAINT email_confirmations_pkey PRIMARY KEY (id);


--
-- Name: event_holiday_break event_holiday_break_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_holiday_break
    ADD CONSTRAINT event_holiday_break_pkey PRIMARY KEY (event_id, holiday_break_id);


--
-- Name: event_instances event_instances_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_instances
    ADD CONSTRAINT event_instances_pkey PRIMARY KEY (id);


--
-- Name: event_media event_media_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media
    ADD CONSTRAINT event_media_pkey PRIMARY KEY (event_id, media_id);


--
-- Name: event_tag event_tag_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_tag
    ADD CONSTRAINT event_tag_pkey PRIMARY KEY (event_id, tag_id);


--
-- Name: event_url event_url_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_url
    ADD CONSTRAINT event_url_pkey PRIMARY KEY (url_id, event_id);


--
-- Name: events_lls events_lls_event_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events_lls
    ADD CONSTRAINT events_lls_event_id_locale_unique UNIQUE (event_id, locale);


--
-- Name: events_lls events_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events_lls
    ADD CONSTRAINT events_lls_pkey PRIMARY KEY (id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: external_organiser_calendars external_organiser_calendars_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.external_organiser_calendars
    ADD CONSTRAINT external_organiser_calendars_pkey PRIMARY KEY (external_id);


--
-- Name: filter_subscriptions filter_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.filter_subscriptions
    ADD CONSTRAINT filter_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: formats_lls formats_lls_format_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats_lls
    ADD CONSTRAINT formats_lls_format_id_locale_unique UNIQUE (format_id, locale);


--
-- Name: formats_lls formats_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats_lls
    ADD CONSTRAINT formats_lls_pkey PRIMARY KEY (id);


--
-- Name: formats formats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats
    ADD CONSTRAINT formats_pkey PRIMARY KEY (id);


--
-- Name: forms forms_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.forms
    ADD CONSTRAINT forms_pkey PRIMARY KEY (id);


--
-- Name: gates gates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gates
    ADD CONSTRAINT gates_pkey PRIMARY KEY (id);


--
-- Name: holiday_breaks_lls holiday_breaks_lls_holiday_break_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks_lls
    ADD CONSTRAINT holiday_breaks_lls_holiday_break_id_locale_unique UNIQUE (holiday_break_id, locale);


--
-- Name: holiday_breaks_lls holiday_breaks_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks_lls
    ADD CONSTRAINT holiday_breaks_lls_pkey PRIMARY KEY (id);


--
-- Name: holiday_breaks holiday_breaks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks
    ADD CONSTRAINT holiday_breaks_pkey PRIMARY KEY (id);


--
-- Name: location_payment_option location_payment_option_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.location_payment_option
    ADD CONSTRAINT location_payment_option_pkey PRIMARY KEY (payment_option_id, location_id);


--
-- Name: locations_lls locations_lls_location_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations_lls
    ADD CONSTRAINT locations_lls_location_id_locale_unique UNIQUE (location_id, locale);


--
-- Name: locations_lls locations_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations_lls
    ADD CONSTRAINT locations_lls_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: oauth_identities oauth_identities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.oauth_identities
    ADD CONSTRAINT oauth_identities_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: organiser_calendars organiser_calendars_id_organiser_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_calendars
    ADD CONSTRAINT organiser_calendars_id_organiser_id_unique UNIQUE (id, organiser_id);


--
-- Name: organiser_calendars organiser_calendars_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_calendars
    ADD CONSTRAINT organiser_calendars_pkey PRIMARY KEY (id);


--
-- Name: organiser_follower organiser_follower_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_follower
    ADD CONSTRAINT organiser_follower_pkey PRIMARY KEY (organiser_id, user_id);


--
-- Name: organiser_media organiser_media_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_media
    ADD CONSTRAINT organiser_media_pkey PRIMARY KEY (organiser_id, media_id);


--
-- Name: organiser_tag organiser_tag_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_tag
    ADD CONSTRAINT organiser_tag_pkey PRIMARY KEY (organiser_id, tag_id);


--
-- Name: organiser_user organiser_user_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_user
    ADD CONSTRAINT organiser_user_pkey PRIMARY KEY (organiser_id, user_id);


--
-- Name: organisers organisers_alias_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers
    ADD CONSTRAINT organisers_alias_unique UNIQUE (alias);


--
-- Name: organisers_lls organisers_lls_organiser_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers_lls
    ADD CONSTRAINT organisers_lls_organiser_id_locale_unique UNIQUE (organiser_id, locale);


--
-- Name: organisers_lls organisers_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers_lls
    ADD CONSTRAINT organisers_lls_pkey PRIMARY KEY (id);


--
-- Name: organisers organisers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers
    ADD CONSTRAINT organisers_pkey PRIMARY KEY (id);


--
-- Name: payment_options_lls payment_options_lls_payment_option_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options_lls
    ADD CONSTRAINT payment_options_lls_payment_option_id_locale_unique UNIQUE (payment_option_id, locale);


--
-- Name: payment_options_lls payment_options_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options_lls
    ADD CONSTRAINT payment_options_lls_pkey PRIMARY KEY (id);


--
-- Name: payment_options payment_options_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options
    ADD CONSTRAINT payment_options_pkey PRIMARY KEY (id);


--
-- Name: place_memberships_lls place_memberships_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships_lls
    ADD CONSTRAINT place_memberships_lls_pkey PRIMARY KEY (id);


--
-- Name: place_memberships_lls place_memberships_lls_place_membership_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships_lls
    ADD CONSTRAINT place_memberships_lls_place_membership_id_locale_unique UNIQUE (place_membership_id, locale);


--
-- Name: place_memberships place_memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships
    ADD CONSTRAINT place_memberships_pkey PRIMARY KEY (id);


--
-- Name: places_lls places_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places_lls
    ADD CONSTRAINT places_lls_pkey PRIMARY KEY (id);


--
-- Name: places_lls places_lls_place_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places_lls
    ADD CONSTRAINT places_lls_place_id_locale_unique UNIQUE (place_id, locale);


--
-- Name: places places_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_pkey PRIMARY KEY (id);


--
-- Name: plans_lls plans_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans_lls
    ADD CONSTRAINT plans_lls_pkey PRIMARY KEY (id);


--
-- Name: plans_lls plans_lls_plan_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans_lls
    ADD CONSTRAINT plans_lls_plan_id_locale_unique UNIQUE (plan_id, locale);


--
-- Name: plans plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_pkey PRIMARY KEY (id);


--
-- Name: price_categories_lls price_categories_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories_lls
    ADD CONSTRAINT price_categories_lls_pkey PRIMARY KEY (id);


--
-- Name: price_categories_lls price_categories_lls_price_category_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories_lls
    ADD CONSTRAINT price_categories_lls_price_category_id_locale_unique UNIQUE (price_category_id, locale);


--
-- Name: price_categories price_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories
    ADD CONSTRAINT price_categories_pkey PRIMARY KEY (id);


--
-- Name: price_groups price_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_groups
    ADD CONSTRAINT price_groups_pkey PRIMARY KEY (id);


--
-- Name: prices prices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prices
    ADD CONSTRAINT prices_pkey PRIMARY KEY (id);


--
-- Name: products_llc products_llc_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products_llc
    ADD CONSTRAINT products_llc_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: regions regions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regions
    ADD CONSTRAINT regions_pkey PRIMARY KEY (id);


--
-- Name: role_user role_user_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_user
    ADD CONSTRAINT role_user_pkey PRIMARY KEY (user_id, role_id);


--
-- Name: roles roles_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_unique UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: tags_lls tags_lls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags_lls
    ADD CONSTRAINT tags_lls_pkey PRIMARY KEY (id);


--
-- Name: tags_lls tags_lls_tag_id_locale_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags_lls
    ADD CONSTRAINT tags_lls_tag_id_locale_unique UNIQUE (tag_id, locale);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: ticket_configs ticket_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_configs
    ADD CONSTRAINT ticket_configs_pkey PRIMARY KEY (id);


--
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (id);


--
-- Name: urls urls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.urls
    ADD CONSTRAINT urls_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: video_urls video_urls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.video_urls
    ADD CONSTRAINT video_urls_pkey PRIMARY KEY (id);


--
-- Name: votes votes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.votes
    ADD CONSTRAINT votes_pkey PRIMARY KEY (id);


--
-- Name: calendar_week_day_week_number_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX calendar_week_day_week_number_index ON public.calendar USING btree (week_day, week_number);


--
-- Name: countries_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX countries_locale_index ON public.countries USING btree (locale);


--
-- Name: email_confirmations_confirmation_code_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX email_confirmations_confirmation_code_index ON public.email_confirmations USING btree (confirmation_code);


--
-- Name: event_instances_date_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_date_index ON public.event_instances USING btree (date);


--
-- Name: event_instances_day_part_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_day_part_index ON public.event_instances USING btree (day_part);


--
-- Name: event_instances_duration_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_duration_index ON public.event_instances USING btree (duration);


--
-- Name: event_instances_location_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_location_id_index ON public.event_instances USING btree (location_id);


--
-- Name: event_instances_price_group_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_price_group_id_index ON public.event_instances USING btree (price_group_id);


--
-- Name: event_instances_starts_at_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_starts_at_index ON public.event_instances USING btree (starts_at);


--
-- Name: event_instances_week_day_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_instances_week_day_index ON public.event_instances USING btree (week_day);


--
-- Name: event_media_event_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_media_event_id_index ON public.event_media USING btree (event_id);


--
-- Name: event_media_media_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_media_media_id_index ON public.event_media USING btree (media_id);


--
-- Name: event_tag_event_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_tag_event_id_index ON public.event_tag USING btree (event_id);


--
-- Name: event_tag_tag_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX event_tag_tag_id_index ON public.event_tag USING btree (tag_id);


--
-- Name: events_adult_presence_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_adult_presence_index ON public.events USING btree (adult_presence);


--
-- Name: events_age_categories_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_age_categories_index ON public.events USING btree (age_categories);


--
-- Name: events_age_from_age_to_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_age_from_age_to_index ON public.events USING btree (age_from, age_to);


--
-- Name: events_approved_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_approved_index ON public.events USING btree (approved);


--
-- Name: events_date_from_date_to_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_date_from_date_to_index ON public.events USING btree (date_from, date_to);


--
-- Name: events_is_free_event_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_is_free_event_index ON public.events USING btree (is_free_event);


--
-- Name: events_languages_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_languages_index ON public.events USING btree (languages);


--
-- Name: events_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_lls_locale_index ON public.events_lls USING btree (locale);


--
-- Name: events_lls_tsvector_description_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_lls_tsvector_description_index ON public.events_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), description));


--
-- Name: events_lls_tsvector_title_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_lls_tsvector_title_index ON public.events_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), (title)::text));


--
-- Name: events_published_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_published_index ON public.events USING btree (published);


--
-- Name: events_scheduling_type_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX events_scheduling_type_index ON public.events USING btree (scheduling_type);


--
-- Name: external_organiser_calendars_external_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX external_organiser_calendars_external_id_index ON public.external_organiser_calendars USING btree (external_id);


--
-- Name: formats__lft__rgt_parent_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX formats__lft__rgt_parent_id_index ON public.formats USING btree (_lft, _rgt, parent_id);


--
-- Name: formats_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX formats_lls_locale_index ON public.formats_lls USING btree (locale);


--
-- Name: forms_file_media_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX forms_file_media_id_index ON public.forms USING btree (file_media_id);


--
-- Name: forms_organiser_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX forms_organiser_id_index ON public.forms USING btree (organiser_id);


--
-- Name: holiday_breaks_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX holiday_breaks_lls_locale_index ON public.holiday_breaks_lls USING btree (locale);


--
-- Name: locations_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX locations_lls_locale_index ON public.locations_lls USING btree (locale);


--
-- Name: media_model_type_model_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_model_type_model_id_index ON public.media USING btree (model_type, model_id);


--
-- Name: orders_payed_by_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_payed_by_index ON public.orders USING btree (payed_by);


--
-- Name: orders_plan_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_plan_id_index ON public.orders USING btree (plan_id);


--
-- Name: organiser_follower_organiser_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_follower_organiser_id_index ON public.organiser_follower USING btree (organiser_id);


--
-- Name: organiser_follower_user_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_follower_user_id_index ON public.organiser_follower USING btree (user_id);


--
-- Name: organiser_media_media_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_media_media_id_index ON public.organiser_media USING btree (media_id);


--
-- Name: organiser_media_organiser_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_media_organiser_id_index ON public.organiser_media USING btree (organiser_id);


--
-- Name: organiser_tag_organiser_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_tag_organiser_id_index ON public.organiser_tag USING btree (organiser_id);


--
-- Name: organiser_tag_tag_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organiser_tag_tag_id_index ON public.organiser_tag USING btree (tag_id);


--
-- Name: organisers_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organisers_lls_locale_index ON public.organisers_lls USING btree (locale);


--
-- Name: organisers_lls_tsvector_description_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organisers_lls_tsvector_description_index ON public.organisers_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), description));


--
-- Name: organisers_lls_tsvector_title_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organisers_lls_tsvector_title_index ON public.organisers_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), (title)::text));


--
-- Name: organisers_tsvector_title_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX organisers_tsvector_title_index ON public.organisers USING gin (to_tsvector('english'::regconfig, (name)::text));


--
-- Name: password_resets_email_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX password_resets_email_index ON public.password_resets USING btree (email);


--
-- Name: password_resets_token_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX password_resets_token_index ON public.password_resets USING btree (token);


--
-- Name: payment_options_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_options_lls_locale_index ON public.payment_options_lls USING btree (locale);


--
-- Name: place_memberships_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX place_memberships_lls_locale_index ON public.place_memberships_lls USING btree (locale);


--
-- Name: places_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX places_lls_locale_index ON public.places_lls USING btree (locale);


--
-- Name: places_lls_tsvector_description_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX places_lls_tsvector_description_index ON public.places_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), description));


--
-- Name: places_lls_tsvector_title_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX places_lls_tsvector_title_index ON public.places_lls USING gin (to_tsvector(public.locale_to_ts_lang(locale), (title)::text));


--
-- Name: plans_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX plans_lls_locale_index ON public.plans_lls USING btree (locale);


--
-- Name: price_categories_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX price_categories_lls_locale_index ON public.price_categories_lls USING btree (locale);


--
-- Name: tags__lft__rgt_parent_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tags__lft__rgt_parent_id_index ON public.tags USING btree (_lft, _rgt, parent_id);


--
-- Name: tags_lls_locale_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tags_lls_locale_index ON public.tags_lls USING btree (locale);


--
-- Name: urls_url_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX urls_url_index ON public.urls USING btree (url);


--
-- Name: video_urls_url_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX video_urls_url_index ON public.video_urls USING btree (url);


--
-- Name: votes_voteable_id_voteable_type_user_id_index; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX votes_voteable_id_voteable_type_user_id_index ON public.votes USING btree (voteable_id, voteable_type, user_id);


--
-- Name: organiser_entities_views _RETURN; Type: RULE; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public.organiser_entities_views AS
 WITH l AS (
         SELECT jsonb_array_elements(events.languages) AS languages,
            events.organiser_id
           FROM public.events
          GROUP BY events.languages, events.organiser_id
        ), ac AS (
         SELECT jsonb_array_elements(events.age_categories) AS age_categories,
            events.organiser_id
           FROM public.events
          GROUP BY events.age_categories, events.organiser_id
        ), t AS (
         WITH t_lls AS (
                 SELECT tags_lls.tag_id,
                    jsonb_object_agg(tags_lls.locale, tags_lls.title) AS title
                   FROM public.tags_lls
                  GROUP BY tags_lls.tag_id
                )
         SELECT DISTINCT e_1.organiser_id,
            jsonb_build_object('id', t_1.id, 'title', t_lls.title) AS tags,
            t_1.id AS tag_id
           FROM (((public.events e_1
             JOIN public.event_tag et ON ((et.event_id = e_1.id)))
             JOIN public.tags t_1 ON ((et.tag_id = t_1.id)))
             JOIN t_lls ON ((t_lls.tag_id = t_1.id)))
          GROUP BY t_1.id, t_lls.title, e_1.organiser_id
        ), f AS (
         WITH f_lls AS (
                 SELECT formats_lls.format_id,
                    jsonb_object_agg(formats_lls.locale, formats_lls.title) AS title
                   FROM public.formats_lls
                  GROUP BY formats_lls.format_id
                )
         SELECT DISTINCT e_1.organiser_id,
            jsonb_build_object('id', f_1.id, 'title', f_lls.title) AS formats,
            f_1.id AS format_id
           FROM ((public.events e_1
             JOIN public.formats f_1 ON ((e_1.format_id = f_1.id)))
             JOIN f_lls ON ((f_lls.format_id = f_1.id)))
          GROUP BY f_1.id, f_lls.title, e_1.organiser_id
        ), h AS (
         WITH h_lls AS (
                 SELECT holiday_breaks_lls.holiday_break_id,
                    jsonb_object_agg(holiday_breaks_lls.locale, holiday_breaks_lls.title) AS title
                   FROM public.holiday_breaks_lls
                  GROUP BY holiday_breaks_lls.holiday_break_id
                )
         SELECT DISTINCT h_1.organiser_id,
            jsonb_build_object('id', h_1.id, 'title', h_lls.title, 'from_date', h_1.from_date, 'to_date', h_1.to_date) AS holiday_breaks,
            h_1.id AS holiday_break_id
           FROM (public.holiday_breaks h_1
             JOIN h_lls ON ((h_lls.holiday_break_id = h_1.id)))
          GROUP BY h_1.id, h_lls.title, h_1.organiser_id
        )
 SELECT o.id AS organiser_id,
    COALESCE(jsonb_object_agg(f.format_id, f.formats) FILTER (WHERE (f.formats IS NOT NULL)), '{}'::jsonb) AS formats,
    COALESCE(jsonb_agg(DISTINCT e.scheduling_type) FILTER (WHERE (e.scheduling_type IS NOT NULL)), '[]'::jsonb) AS scheduling_type,
    COALESCE(jsonb_agg(DISTINCT l.languages) FILTER (WHERE (l.languages IS NOT NULL)), '[]'::jsonb) AS languages,
    COALESCE(jsonb_agg(DISTINCT ac.age_categories) FILTER (WHERE (ac.age_categories IS NOT NULL)), '[]'::jsonb) AS age_categories,
    COALESCE(jsonb_object_agg(t.tag_id, t.tags) FILTER (WHERE (t.tags IS NOT NULL)), '{}'::jsonb) AS tags,
    COALESCE(jsonb_agg(DISTINCT h.holiday_breaks) FILTER (WHERE (h.holiday_breaks IS NOT NULL)), '[]'::jsonb) AS holiday_breaks
   FROM ((((((public.organisers o
     LEFT JOIN public.events e ON ((o.id = e.organiser_id)))
     LEFT JOIN l ON ((l.organiser_id = o.id)))
     LEFT JOIN ac ON ((ac.organiser_id = o.id)))
     LEFT JOIN t ON ((t.organiser_id = o.id)))
     LEFT JOIN f ON ((f.organiser_id = o.id)))
     LEFT JOIN h ON ((h.organiser_id = o.id)))
  GROUP BY o.id;


--
-- Name: event_views _RETURN; Type: RULE; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW public.event_views AS
 WITH lls AS (
         SELECT events_lls.event_id,
            jsonb_object_agg(events_lls.locale, events_lls.title) AS title,
            jsonb_object_agg(events_lls.locale, events_lls.description) AS description,
            public.tsvector_agg(events_lls.lexemes) AS lexemes
           FROM public.events_lls
          GROUP BY events_lls.event_id
        ), o AS (
         WITH o_lls AS (
                 SELECT organisers_lls.organiser_id,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.title) AS title,
                    jsonb_object_agg(organisers_lls.locale, organisers_lls.description) AS description,
                    public.tsvector_agg(organisers_lls.title_lexemes) AS title_lexemes,
                    public.tsvector_agg(organisers_lls.description_lexemes) AS description_lexemes
                   FROM public.organisers_lls
                  GROUP BY organisers_lls.organiser_id
                )
         SELECT o_1.id AS organiser_id,
            o_1.demo_lang,
            public.tsvector_agg(o_lls.title_lexemes) AS title_lexemes,
            public.tsvector_agg(o_lls.description_lexemes) AS description_lexemes,
            jsonb_build_object('title', o_lls.title, 'description', o_lls.description, 'name', o_1.name, 'alias', o_1.alias, 'activity_types', o_1.activity_types, 'languages', o_1.languages, 'cover_media_id', o_1.cover_media_id, 'published', o_1.published, 'status', o_1.status) AS organiser
           FROM (public.organisers o_1
             LEFT JOIN o_lls ON ((o_lls.organiser_id = o_1.id)))
          GROUP BY o_1.id, o_lls.title, o_lls.description
        ), m AS (
         SELECT event_media.event_id,
            (('/'::text || concat_ws('/'::text, media.disk, media.model_type, media.model_id, media.id, 'conversions')) || '{{size}}.jpg'::text) AS cover
           FROM ((public.media
             JOIN public.event_media ON ((media.id = event_media.media_id)))
             JOIN public.events ON ((events.id = event_media.event_id)))
          WHERE (media.id = events.cover_media_id)
        ), t AS (
         WITH t_lls AS (
                 SELECT tags_lls.tag_id,
                    jsonb_object_agg(tags_lls.locale, tags_lls.title) AS title
                   FROM public.tags_lls
                  GROUP BY tags_lls.tag_id
                )
         SELECT event_tag.event_id,
            jsonb_object_agg(tags.id, jsonb_build_object('title', t_lls.title)) AS tags
           FROM ((public.tags
             JOIN public.event_tag ON ((tags.id = event_tag.tag_id)))
             JOIN t_lls ON ((tags.id = t_lls.tag_id)))
          GROUP BY event_tag.event_id
        ), r AS (
         SELECT avg(votes.vote) AS rating,
            votes.voteable_id AS event_id
           FROM public.votes
          WHERE ((votes.voteable_id IS NOT NULL) AND ((votes.voteable_type)::text = 'events'::text))
          GROUP BY votes.voteable_id
        ), mm AS (
         SELECT ei.event_id,
            min(ei.date) AS date_min,
            max(ei.date) AS date_max
           FROM public.event_instances ei
          WHERE (ei.date IS NOT NULL)
          GROUP BY ei.event_id
        ), u AS (
         SELECT users.id,
            jsonb_build_object('name', users.name, 'email', users.email, 'interface_language', users.interface_language, 'languages', users.languages) AS usr
           FROM public.users
        ), l AS (
         SELECT ei.event_id,
            jsonb_object_agg(DISTINCT ct.id, ct.title) AS cities,
            jsonb_object_agg(DISTINCT cn.id, cn.title) AS countries
           FROM ((((public.event_instances ei
             JOIN public.locations l_1 ON ((l_1.id = ei.location_id)))
             JOIN public.addresses a ON ((a.id = l_1.address_id)))
             JOIN public.cities ct ON ((ct.id = a.city_id)))
             JOIN public.countries cn ON ((cn.id = ct.country_id)))
          GROUP BY ei.event_id
        ), hb AS (
         WITH hb_lls AS (
                 SELECT holiday_breaks_lls.holiday_break_id,
                    jsonb_object_agg(holiday_breaks_lls.locale, holiday_breaks_lls.title) AS title
                   FROM public.holiday_breaks_lls
                  GROUP BY holiday_breaks_lls.holiday_break_id
                )
         SELECT ehb.event_id,
            jsonb_object_agg(hb_1.id, jsonb_build_object('id', hb_1.id, 'title', hb_lls.title, 'from_date', hb_1.from_date, 'to_date', hb_1.to_date)) AS holiday_breaks
           FROM ((public.holiday_breaks hb_1
             JOIN public.event_holiday_break ehb ON ((ehb.holiday_break_id = hb_1.id)))
             JOIN hb_lls ON ((hb_lls.holiday_break_id = hb_1.id)))
          GROUP BY ehb.event_id
        )
 SELECT e.id,
    e.slug,
    lls.title,
    lls.description,
    e.organiser_id,
    o.organiser,
    l.cities,
    l.countries,
    hb.holiday_breaks,
    e.date_from,
    mm.date_min,
    e.date_to,
    mm.date_max,
    e.format_id,
    e.age_categories,
    e.age_from,
    e.age_to,
    COALESCE(e.languages, '[]'::jsonb) AS languages,
    e.scheduling_type,
    e.adult_presence,
    e.published,
    e.status,
    m.cover,
    t.tags,
    e.is_free_event,
    e.created_at,
    e.created_by,
    e.updated_at,
    e.updated_by,
    u.usr AS creator,
    c.usr AS editor,
    lls.lexemes AS _txsearch,
    r.rating,
    o.demo_lang
   FROM ((((((((((public.events e
     JOIN u u ON ((e.created_by = u.id)))
     LEFT JOIN u c ON ((e.updated_by = c.id)))
     LEFT JOIN o ON ((o.organiser_id = e.organiser_id)))
     LEFT JOIN lls ON ((lls.event_id = e.id)))
     LEFT JOIN mm ON ((mm.event_id = e.id)))
     LEFT JOIN m ON ((m.event_id = e.id)))
     LEFT JOIN t ON ((t.event_id = e.id)))
     LEFT JOIN l ON ((l.event_id = e.id)))
     LEFT JOIN r ON ((r.event_id = e.id)))
     LEFT JOIN hb ON ((hb.event_id = e.id)));


--
-- Name: event_instances event_instance_day_part; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER event_instance_day_part BEFORE INSERT OR UPDATE ON public.event_instances FOR EACH ROW EXECUTE PROCEDURE public.event_instance_day_part_calc_trigger();


--
-- Name: events_lls events_lls_tsvector; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER events_lls_tsvector BEFORE INSERT OR UPDATE ON public.events_lls FOR EACH ROW EXECUTE PROCEDURE public.events_lls_tsvector_trigger();


--
-- Name: organisers_lls organisers_lls_tsvector; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER organisers_lls_tsvector BEFORE INSERT OR UPDATE ON public.organisers_lls FOR EACH ROW EXECUTE PROCEDURE public.organisers_lls_tsvector_trigger();


--
-- Name: places_lls places_lls_tsvector; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER places_lls_tsvector BEFORE INSERT OR UPDATE ON public.places_lls FOR EACH ROW EXECUTE PROCEDURE public.places_lls_tsvector_trigger();


--
-- Name: addresses addresses_city_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_city_id_foreign FOREIGN KEY (city_id) REFERENCES public.cities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: affiche_organiser affiche_organiser_affiche_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_organiser
    ADD CONSTRAINT affiche_organiser_affiche_id_foreign FOREIGN KEY (affiche_id) REFERENCES public.affiches(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiche_organiser affiche_organiser_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_organiser
    ADD CONSTRAINT affiche_organiser_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiche_place affiche_place_affiche_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_place
    ADD CONSTRAINT affiche_place_affiche_id_foreign FOREIGN KEY (affiche_id) REFERENCES public.affiches(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiche_place affiche_place_place_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_place
    ADD CONSTRAINT affiche_place_place_id_foreign FOREIGN KEY (place_id) REFERENCES public.places(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiche_user affiche_user_affiche_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_user
    ADD CONSTRAINT affiche_user_affiche_id_foreign FOREIGN KEY (affiche_id) REFERENCES public.affiches(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiche_user affiche_user_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiche_user
    ADD CONSTRAINT affiche_user_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiches affiches_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiches
    ADD CONSTRAINT affiches_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: affiches affiches_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affiches
    ADD CONSTRAINT affiches_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cities cities_country_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cities
    ADD CONSTRAINT cities_country_id_foreign FOREIGN KEY (country_id) REFERENCES public.countries(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: clients clients_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: clients clients_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: contact_event contact_event_contact_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_event
    ADD CONSTRAINT contact_event_contact_id_foreign FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: contact_event contact_event_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_event
    ADD CONSTRAINT contact_event_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: contacts contacts_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: countries countries_currency_iso_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_currency_iso_foreign FOREIGN KEY (currency_iso) REFERENCES public.currencies(iso) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: email_confirmations email_confirmations_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_confirmations
    ADD CONSTRAINT email_confirmations_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_holiday_break event_holiday_break_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_holiday_break
    ADD CONSTRAINT event_holiday_break_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_holiday_break event_holiday_break_holiday_break_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_holiday_break
    ADD CONSTRAINT event_holiday_break_holiday_break_id_foreign FOREIGN KEY (holiday_break_id) REFERENCES public.holiday_breaks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_instances event_instances_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_instances
    ADD CONSTRAINT event_instances_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_instances event_instances_location_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_instances
    ADD CONSTRAINT event_instances_location_id_foreign FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_instances event_instances_price_group_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_instances
    ADD CONSTRAINT event_instances_price_group_id_foreign FOREIGN KEY (price_group_id) REFERENCES public.price_groups(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_media event_media_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media
    ADD CONSTRAINT event_media_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_media event_media_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media
    ADD CONSTRAINT event_media_media_id_foreign FOREIGN KEY (media_id) REFERENCES public.media(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_tag event_tag_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_tag
    ADD CONSTRAINT event_tag_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_tag event_tag_tag_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_tag
    ADD CONSTRAINT event_tag_tag_id_foreign FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_url event_url_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_url
    ADD CONSTRAINT event_url_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: event_url event_url_url_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_url
    ADD CONSTRAINT event_url_url_id_foreign FOREIGN KEY (url_id) REFERENCES public.urls(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events events_cover_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_cover_media_id_foreign FOREIGN KEY (cover_media_id) REFERENCES public.media(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events events_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events_lls events_lls_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events_lls
    ADD CONSTRAINT events_lls_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events events_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events events_status_changed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_status_changed_by_foreign FOREIGN KEY (status_changed_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: external_organiser_calendars external_organiser_calendars_calendar_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.external_organiser_calendars
    ADD CONSTRAINT external_organiser_calendars_calendar_id_foreign FOREIGN KEY (calendar_id) REFERENCES public.organiser_calendars(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: external_organiser_calendars external_organiser_calendars_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.external_organiser_calendars
    ADD CONSTRAINT external_organiser_calendars_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: filter_subscriptions filter_subscriptions_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.filter_subscriptions
    ADD CONSTRAINT filter_subscriptions_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: filter_subscriptions filter_subscriptions_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.filter_subscriptions
    ADD CONSTRAINT filter_subscriptions_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: form_ticket_config form_ticket_config_form_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_ticket_config
    ADD CONSTRAINT form_ticket_config_form_id_foreign FOREIGN KEY (form_id) REFERENCES public.forms(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: form_ticket_config form_ticket_config_ticket_config_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_ticket_config
    ADD CONSTRAINT form_ticket_config_ticket_config_id_foreign FOREIGN KEY (ticket_config_id) REFERENCES public.ticket_configs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: formats_lls formats_lls_format_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.formats_lls
    ADD CONSTRAINT formats_lls_format_id_foreign FOREIGN KEY (format_id) REFERENCES public.formats(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: forms forms_file_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.forms
    ADD CONSTRAINT forms_file_media_id_foreign FOREIGN KEY (file_media_id) REFERENCES public.media(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: forms forms_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.forms
    ADD CONSTRAINT forms_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: holiday_breaks_lls holiday_breaks_lls_holiday_break_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks_lls
    ADD CONSTRAINT holiday_breaks_lls_holiday_break_id_foreign FOREIGN KEY (holiday_break_id) REFERENCES public.holiday_breaks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: holiday_breaks holiday_breaks_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.holiday_breaks
    ADD CONSTRAINT holiday_breaks_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: location_payment_option location_payment_option_location_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.location_payment_option
    ADD CONSTRAINT location_payment_option_location_id_foreign FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: location_payment_option location_payment_option_payment_option_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.location_payment_option
    ADD CONSTRAINT location_payment_option_payment_option_id_foreign FOREIGN KEY (payment_option_id) REFERENCES public.payment_options(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: locations locations_address_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_address_id_foreign FOREIGN KEY (address_id) REFERENCES public.addresses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: locations_lls locations_lls_location_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations_lls
    ADD CONSTRAINT locations_lls_location_id_foreign FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: locations locations_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: locations locations_place_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_place_id_foreign FOREIGN KEY (place_id) REFERENCES public.places(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: oauth_identities oauth_identities_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.oauth_identities
    ADD CONSTRAINT oauth_identities_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: orders orders_payed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_payed_by_foreign FOREIGN KEY (payed_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: orders orders_plan_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_plan_id_foreign FOREIGN KEY (plan_id) REFERENCES public.plans(id) ON UPDATE RESTRICT ON DELETE RESTRICT;


--
-- Name: organiser_calendars organiser_calendars_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_calendars
    ADD CONSTRAINT organiser_calendars_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_calendars organiser_calendars_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_calendars
    ADD CONSTRAINT organiser_calendars_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_calendars organiser_calendars_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_calendars
    ADD CONSTRAINT organiser_calendars_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_follower organiser_follower_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_follower
    ADD CONSTRAINT organiser_follower_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_follower organiser_follower_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_follower
    ADD CONSTRAINT organiser_follower_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_media organiser_media_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_media
    ADD CONSTRAINT organiser_media_media_id_foreign FOREIGN KEY (media_id) REFERENCES public.media(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_media organiser_media_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_media
    ADD CONSTRAINT organiser_media_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_tag organiser_tag_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_tag
    ADD CONSTRAINT organiser_tag_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_tag organiser_tag_tag_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_tag
    ADD CONSTRAINT organiser_tag_tag_id_foreign FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_user organiser_user_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_user
    ADD CONSTRAINT organiser_user_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organiser_user organiser_user_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organiser_user
    ADD CONSTRAINT organiser_user_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organisers organisers_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers
    ADD CONSTRAINT organisers_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organisers_lls organisers_lls_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers_lls
    ADD CONSTRAINT organisers_lls_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: organisers organisers_status_changed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisers
    ADD CONSTRAINT organisers_status_changed_by_foreign FOREIGN KEY (status_changed_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: payment_options_lls payment_options_lls_payment_option_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options_lls
    ADD CONSTRAINT payment_options_lls_payment_option_id_foreign FOREIGN KEY (payment_option_id) REFERENCES public.payment_options(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: payment_options payment_options_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_options
    ADD CONSTRAINT payment_options_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: place_memberships_lls place_memberships_lls_place_membership_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships_lls
    ADD CONSTRAINT place_memberships_lls_place_membership_id_foreign FOREIGN KEY (place_membership_id) REFERENCES public.place_memberships(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: place_memberships place_memberships_place_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_memberships
    ADD CONSTRAINT place_memberships_place_id_foreign FOREIGN KEY (place_id) REFERENCES public.places(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places places_address_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_address_id_foreign FOREIGN KEY (address_id) REFERENCES public.addresses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places places_contact_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_contact_id_foreign FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places places_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places_lls places_lls_place_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places_lls
    ADD CONSTRAINT places_lls_place_id_foreign FOREIGN KEY (place_id) REFERENCES public.places(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places places_published_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_published_by_foreign FOREIGN KEY (published_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: places places_status_changed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_status_changed_by_foreign FOREIGN KEY (status_changed_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: plans plans_currency_iso_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_currency_iso_foreign FOREIGN KEY (currency_iso) REFERENCES public.currencies(iso) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: plans_lls plans_lls_plan_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans_lls
    ADD CONSTRAINT plans_lls_plan_id_foreign FOREIGN KEY (plan_id) REFERENCES public.plans(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: price_categories_lls price_categories_lls_price_category_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories_lls
    ADD CONSTRAINT price_categories_lls_price_category_id_foreign FOREIGN KEY (price_category_id) REFERENCES public.price_categories(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: price_categories price_categories_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_categories
    ADD CONSTRAINT price_categories_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: prices prices_currency_iso_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prices
    ADD CONSTRAINT prices_currency_iso_foreign FOREIGN KEY (currency_iso) REFERENCES public.currencies(iso) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: prices prices_price_category_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prices
    ADD CONSTRAINT prices_price_category_id_foreign FOREIGN KEY (price_category_id) REFERENCES public.price_categories(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: prices prices_price_group_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prices
    ADD CONSTRAINT prices_price_group_id_foreign FOREIGN KEY (price_group_id) REFERENCES public.price_groups(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: regions regions_country_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.regions
    ADD CONSTRAINT regions_country_id_foreign FOREIGN KEY (country_id) REFERENCES public.countries(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: role_user role_user_role_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_user
    ADD CONSTRAINT role_user_role_id_foreign FOREIGN KEY (role_id) REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: role_user role_user_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_user
    ADD CONSTRAINT role_user_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tags_lls tags_lls_tag_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags_lls
    ADD CONSTRAINT tags_lls_tag_id_foreign FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tags tags_published_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_published_by_foreign FOREIGN KEY (published_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ticket_configs ticket_configs_event_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_configs
    ADD CONSTRAINT ticket_configs_event_id_foreign FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ticket_configs ticket_configs_location_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_configs
    ADD CONSTRAINT ticket_configs_location_id_foreign FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ticket_configs ticket_configs_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_configs
    ADD CONSTRAINT ticket_configs_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tickets tickets_client_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_client_id_foreign FOREIGN KEY (client_id) REFERENCES public.clients(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tickets tickets_ticket_config_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_ticket_config_id_foreign FOREIGN KEY (ticket_config_id) REFERENCES public.ticket_configs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tickets tickets_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: urls urls_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.urls
    ADD CONSTRAINT urls_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: video_urls video_urls_organiser_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.video_urls
    ADD CONSTRAINT video_urls_organiser_id_foreign FOREIGN KEY (organiser_id) REFERENCES public.organisers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: votes votes_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.votes
    ADD CONSTRAINT votes_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

