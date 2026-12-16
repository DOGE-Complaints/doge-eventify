# ER: Pricing

Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).
Grey boxes without columns belong to other domains (see their diagrams).

```mermaid
erDiagram
  price_groups {
    integer id PK
    timestamp created_at
    timestamp updated_at
  }
  prices {
    integer id PK
    integer price_category_id FK
    integer price_group_id FK "not null"
    char currency_iso FK
    double amount
    price_per per
  }
  price_categories {
    integer id PK
    integer organiser_id FK
    smallint age_from
    smallint age_to
    jsonb age_categories
    timestamp created_at
    timestamp updated_at
  }
  price_categories_lls {
    integer id PK
    char locale UK "not null"
    integer price_category_id FK,UK "not null"
    varchar title
    text description
  }
  currencies {
    char iso PK
    char symbol "not null"
    boolean prepend
  }
  countries {
    ref id "Geo and places"
  }
  event_instances {
    ref id "Events and schedule"
  }
  organisers {
    ref id "Organisers"
  }
  plans {
    ref id "Billing: organiser plans"
  }
  tickets {
    ref id "Registration: tickets and forms"
  }
  currencies |o--o{ countries : "currency_iso"
  currencies |o--o{ prices : "currency_iso"
  currencies |o..o{ tickets : "price_currency (implicit)"
  currencies ||--o{ plans : "currency_iso"
  organisers |o--o{ price_categories : "organiser_id"
  price_categories |o--o{ prices : "price_category_id"
  price_categories ||--o{ price_categories_lls : "price_category_id"
  price_groups |o--o{ event_instances : "price_group_id"
  price_groups ||--o{ prices : "price_group_id"
```
