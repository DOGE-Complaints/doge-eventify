# ER: Billing: organiser plans

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  plans {
    integer id PK
    integer duration "not null"
    integer cost
    timestamp starts_at "not null"
    timestamp ends_at "not null"
    boolean published "not null"
    integer ordering "not null"
    smallint state "not null"
    char locale "not null"
    char currency_iso FK "not null"
    timestamp created_at
    timestamp updated_at
    plan_unit unit
  }
  plans_lls {
    integer id PK
    char locale UK "not null"
    integer plan_id FK,UK "not null"
    varchar title "not null"
    text description "not null"
  }
  orders {
    uuid id PK
    varchar product_id
    varchar payment_id
    timestamp created_at
    timestamp updated_at
    payment_status payment_status
    integer plan_id FK "not null"
    integer payed_by FK
  }
  products {
    integer id PK
    timestamp created_at
    timestamp updated_at
  }
  products_llc {
    integer id PK
    timestamp created_at
    timestamp updated_at
  }
  currencies {
    ref iso "Pricing"
  }
  organiser_calendars {
    ref id "Organisers"
  }
  users {
    ref id "Identity and access"
  }
  currencies ||--o{ plans : "currency_iso"
  organiser_calendars |o..o{ orders : "product_id (logical)"
  plans ||--o{ orders : "plan_id"
  plans ||--o{ plans_lls : "plan_id"
  users |o--o{ orders : "payed_by"
```
