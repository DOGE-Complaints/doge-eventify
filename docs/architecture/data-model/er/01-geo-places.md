# ER: Geo and places

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  countries {
    integer id PK
    char iso
    char locale
    char currency_iso FK
    varchar phone_code
    point point
    timestamp created_at
    timestamp updated_at
    varchar title "not null"
  }
  regions {
    integer id PK
    varchar title "not null"
    integer country_id FK
    point point
    timestamp created_at
    timestamp updated_at
  }
  cities {
    integer id PK
    varchar alias UK
    point point
    timestamp created_at
    timestamp updated_at
    varchar title "not null"
    integer zoom
    integer country_id FK
  }
  addresses {
    integer id PK
    integer city_id FK
    text address "not null"
    varchar postal_code
    point point "not null"
    timestamp created_at
    timestamp updated_at
    varchar google_place_id UK
    integer created_by
    integer updated_by
  }
  places {
    integer id PK
    integer contact_id FK
    integer created_by FK "not null"
    integer updated_by "not null"
    timestamp created_at
    timestamp updated_at
    integer address_id FK
    review_status status
    boolean published "not null"
    integer status_changed_by FK
    timestamp status_changed_at
    integer published_by FK
    timestamp published_at
  }
  places_lls {
    integer id PK
    char locale UK "not null"
    integer place_id FK,UK "not null"
    varchar title "not null"
    text description
    tsvector title_lexemes "not null"
    tsvector description_lexemes "not null"
  }
  place_memberships {
    integer id PK
    integer place_id FK "not null"
  }
  place_memberships_lls {
    integer id PK
    char locale UK "not null"
    integer place_membership_id FK,UK "not null"
    varchar title "not null"
    text description
  }
  locations {
    integer id PK
    point point
    integer address_id FK
    integer organiser_id FK "not null"
    timestamp created_at
    timestamp updated_at
    integer place_id FK
  }
  locations_lls {
    integer id PK
    char locale UK "not null"
    integer location_id FK,UK "not null"
    varchar title
    text description
  }
  affiche_place {
    ref affiche_id "Media, votes, subscriptions, affiches"
  }
  contacts {
    ref id "Organisers"
  }
  currencies {
    ref iso "Pricing"
  }
  event_instances {
    ref id "Events and schedule"
  }
  location_payment_option {
    ref payment_option_id "Organisers"
  }
  organisers {
    ref id "Organisers"
  }
  ticket_configs {
    ref id "Registration: tickets and forms"
  }
  users {
    ref id "Identity and access"
  }
  addresses |o--o{ locations : "address_id"
  addresses |o--o{ places : "address_id"
  cities |o--o{ addresses : "city_id"
  contacts |o--o{ places : "contact_id"
  countries |o--o{ cities : "country_id"
  countries |o--o{ regions : "country_id"
  currencies |o--o{ countries : "currency_iso"
  locations |o--o{ event_instances : "location_id"
  locations ||--o{ location_payment_option : "location_id"
  locations ||--o{ locations_lls : "location_id"
  locations ||--o{ ticket_configs : "location_id"
  organisers ||--o{ locations : "organiser_id"
  place_memberships ||--o{ place_memberships_lls : "place_membership_id"
  places |o--o{ locations : "place_id"
  places ||--o{ affiche_place : "place_id"
  places ||--o{ place_memberships : "place_id"
  places ||--o{ places_lls : "place_id"
  users |o--o{ places : "published_by"
  users |o--o{ places : "status_changed_by"
  users |o..o{ addresses : "created_by (implicit)"
  users |o..o{ addresses : "updated_by (implicit)"
  users |o..o{ places : "updated_by (implicit)"
  users ||--o{ places : "created_by"
```
