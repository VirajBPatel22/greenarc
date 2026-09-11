# GreenArc — system design

Every diagram on this page is live. **Click a box** to open the file or the
working notes that own it. GitHub renders these from source, so when the code
moves the diagram moves with it.

- 🟢 **green** — built and tested
- 🔵 **blue** — domain engine · *Krushna*
- 🟦 **teal** — interface · *Virajkumar*
- 🟡 **amber** — intake, evidence, reporting · *Neel*

---

## 1. Layered architecture

The domain layer knows nothing about HTTP, storage or any model provider. That
is what lets it be tested offline in milliseconds, demonstrated from a command
line if the interface breaks, and re-pointed at a different model by changing one
adapter.

```mermaid
flowchart TB
    subgraph P["PRESENTATION"]
        direction LR
        P1["Graph editor"]:::teal
        P2["Plant view"]:::teal
        P3["Advisor + MACC"]:::teal
        P4["Report viewer"]:::teal
    end

    GW["<b>Application gateway</b><br/>auth · session · persistence · intake"]:::amber

    subgraph D["DOMAIN — pure, no I/O"]
        direction LR
        D1["units.py"]:::green
        D2["schema.py"]:::green
        D3["balance.py"]:::green
        D4["factors.py"]:::green
        D5["sec.py"]:::green
        D6["leaks.py"]:::green
        D7["interventions.py"]:::green
        D8["macc.py"]:::green
    end

    subgraph A["ADAPTERS — behind interfaces"]
        direction LR
        A1["Document parser"]:::amber
        A2["Retrieval client"]:::amber
        A3["Model client"]:::amber
        A4["Repository"]:::amber
    end

    ST[("Document store<br/>+ lexical and vector indices")]:::grey

    P --> GW --> D --> A --> ST

    click P1 "../refs/virajkumar.md"
    click P2 "../refs/virajkumar.md"
    click P3 "../refs/virajkumar.md"
    click P4 "../refs/neel.md"
    click GW "../refs/neel.md"
    click D1 "../engine/domain/units.py"
    click D2 "../engine/domain/schema.py"
    click D3 "../engine/domain/balance.py"
    click D4 "../engine/domain/factors.py"
    click D5 "../engine/domain/sec.py"
    click D6 "../engine/domain/leaks.py"
    click D7 "../engine/domain/interventions.py"
    click D8 "../engine/domain/macc.py"
    click A1 "../refs/neel.md"
    click A2 "../refs/neel.md"
    click A3 "../refs/neel.md"
    click A4 "../refs/neel.md"

    classDef green fill:#E3F7F2,stroke:#146E3C,stroke-width:2px,color:#132649
    classDef blue  fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef teal  fill:#E6F4F4,stroke:#006E73,color:#132649
    classDef amber fill:#FDF6E3,stroke:#B8860B,color:#132649
    classDef grey  fill:#F6F8FA,stroke:#666D80,color:#132649
```

---

## 2. Assessment sequence

Note where evidence comes from: a **cache**, not a live call. Retrieval is
precomputed for the intervention catalogue, so nothing on the critical path of an
assessment depends on a network being available.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant G as Gateway
    participant U as Assess use case
    participant D as Domain services
    participant R as Repository

    C->>G: POST /assess
    G->>U: facility graph + billing periods
    U->>D: compute emissions, SEC, closure
    D->>D: rank losses (four classes)
    D->>D: generate + cost interventions
    U->>R: fetch cached evidence
    R-->>U: citation bundles
    U-->>G: assessment document
    G-->>C: 200 OK
    Note over D,R: no model provider on this path
```

---

## 3. Data model

One nested document per facility. The graph, its bills and its assessments stay
together, which keeps an assessment internally consistent.

```mermaid
erDiagram
    FACILITY ||--o{ NODE : declares
    FACILITY ||--o{ STREAM : declares
    FACILITY ||--o{ BILLING_PERIOD : has
    FACILITY ||--o{ ASSESSMENT : yields
    NODE ||--o{ STREAM : "source / target"

    FACILITY {
        string id
        string sector
        string district
        float  contract_demand_kva
        Measured product_output
    }
    NODE {
        string   id
        Role     role
        NodeClass node_class
        float    rated_kw
        float    hours_per_year
        float    load_factor
        Tier     tier
    }
    STREAM {
        string     id
        string     source
        string     target
        StreamKind kind
        Measured   quantity
        Destination destination
    }
    BILLING_PERIOD {
        string   label
        Measured electricity
        Measured amount
        float    extraction_confidence
    }
    ASSESSMENT {
        float sec
        float emissions
        float closure_gap
        json  losses
        json  interventions
        json  scheme_eligibility
    }
```

Source of truth: [`engine/domain/schema.py`](../engine/domain/schema.py)

---

## 4. The four loss classes

Classes L1 to L3 are standard in energy-audit practice. **L4 is ours**, and it is
the one that works when the plant has no instrumentation.

```mermaid
flowchart LR
    subgraph L["Loss classification"]
        direction TB
        L1["<b>L1 Direct</b><br/>emission share out of<br/>proportion to output"]:::green
        L2["<b>L2 Efficiency</b><br/>SEC above sector<br/>benchmark"]:::green
        L3["<b>L3 Circularity</b><br/>stream discarded despite<br/>a recovery route"]:::green
        L4["<b>L4 Closure</b><br/>billed exceeds<br/>attributable demand"]:::red
    end
    L1 --> SC["Composite score<br/>rank and present"]:::green
    L2 --> SC
    L3 --> SC
    L4 --> SC

    click L2 "../engine/domain/sec.py" "Built — sec.py"
    click L4 "../engine/domain/balance.py" "Built — balance.py"
    click SC "../engine/domain/leaks.py"

    classDef blue  fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef red   fill:#FDE8EC,stroke:#DF1C41,stroke-width:2px,color:#132649
    classDef green fill:#E3F7F2,stroke:#146E3C,color:#132649
```

**Why L4 matters:** it becomes *more* informative as instrumentation decreases,
because the unattributed share is exactly what sub-metering would otherwise have
revealed. The hardest constraint of the target segment becomes the sharpest
diagnostic.

---

## 5. Intervention pipeline

Stage 3 is load-bearing. A measure that is numerically attractive but technically
inadmissible is rejected before the user ever sees it — that is the difference
between advice and a slogan.

```mermaid
flowchart LR
    S1["1 Applicability<br/>filter"]:::green
    S2["2 Quantify<br/>saving"]:::green
    S3["3 Technical<br/>ceiling"]:::red
    S4["4 Cost and<br/>payback"]:::green
    S5["5 Rank by<br/>abatement cost"]:::green
    S6["6 Bundle to<br/>threshold"]:::green
    S7["7 Bind<br/>evidence"]:::amber
    S8["8 Compose<br/>text"]:::amber
    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8

    click S1 "../engine/domain/interventions.py"
    click S3 "../engine/domain/interventions.py"
    click S6 "../engine/domain/macc.py"
    click S7 "../refs/neel.md"
    click S8 "../refs/neel.md"

    classDef blue  fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef red   fill:#FDE8EC,stroke:#DF1C41,stroke-width:2px,color:#132649
    classDef green fill:#E3F7F2,stroke:#146E3C,color:#132649
    classDef amber fill:#FDF6E3,stroke:#B8860B,color:#132649
```

---

## 6. Evidence binding

The query is never a typed question. It is a **structured claim the engine has
already computed**, going to look for its own justification — which is why
retrieval can filter on metadata before it ever reaches semantic matching.

```mermaid
flowchart LR
    Q["Structured claim<br/>intervention · sector · ceiling"]:::blue
    F["Metadata filter"]:::amber
    R["Hybrid retrieval<br/>lexical + dense, rank fusion"]:::amber
    V{"Verification"}:::amber
    OK["<b>Referenced</b><br/>clause attached"]:::green
    NO["Discarded"]:::grey
    FL["<b>Flagged</b><br/>unreferenced estimate"]:::red
    CORP[("Reference corpus")]:::grey

    Q --> F --> R --> V
    CORP --> R
    V -->|supports| OK
    V -->|contradicts| NO
    V -->|not addressed| FL

    click R "../refs/neel.md"
    click V "../refs/neel.md"

    classDef blue  fill:#EAF1FE,stroke:#2D71F7,color:#132649
    classDef amber fill:#FDF6E3,stroke:#B8860B,color:#132649
    classDef green fill:#E3F7F2,stroke:#146E3C,color:#132649
    classDef red   fill:#FDE8EC,stroke:#DF1C41,color:#132649
    classDef grey  fill:#F6F8FA,stroke:#666D80,color:#132649
```

**The third branch is the point.** Most systems only have the green one. Reporting
that no supporting source was found is more useful than always producing a
confident-looking citation.

---

## 7. Who works where

```mermaid
flowchart LR
    subgraph VP["🟦 Virajkumar — now"]
        V1["Dashboard IA<br/>restructuring"]
        V2["then: Figma screens<br/>→ components"]
    end
    subgraph KP["🔵 Krushna — now"]
        K1["factors · sec"]
        K2["leaks · interventions"]
        K3["macc · bundling"]
    end
    subgraph NP["🟡 Neel — now"]
        N1["Landing page"]
        N2["then: OCR, retrieval,<br/>report export"]
    end
    CONTRACT["<b>schema.py</b><br/>frozen contract"]:::green
    VP --> CONTRACT
    KP --> CONTRACT
    NP --> CONTRACT
    CONTRACT --> DASH["<b>Dashboard build</b><br/>all three converge"]:::amber

    click CONTRACT "../engine/domain/schema.py"
    click VP "../refs/virajkumar.md"
    click KP "../refs/krushna.md"
    click NP "../refs/neel.md"
    click DASH "../design/INDEX.html"

    classDef green fill:#E3F7F2,stroke:#146E3C,stroke-width:2px,color:#132649
    classDef amber fill:#FDF6E3,stroke:#B8860B,stroke-width:2px,color:#132649
```

All three streams read and write the same schema. That is what allows them to run
in parallel — and why the schema changes only by agreement.
