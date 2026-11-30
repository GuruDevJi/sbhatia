---
title: "Making Sense of Ledger, Legal Entity, BSV, and Business Unit Relationships"
date: 2026-03-13
labels:
  - oracle-erp
summary: "A foundational step in any Oracle Cloud ERP implementation is establishing the core financial architecture."
image: "/assets/images/blog/making-sense-of-ledger-legal-entity-bsv/image-1.png"
---
<p>A foundational step in any Oracle Cloud ERP implementation is establishing the core financial
        architecture.</p>

    <p>In this post, we are breaking down the relationships between ledgers, legal entities, balancing segment values
        (BSVs), and business units. This guide explores the purpose of each component, how they interconnect, and how
        these relationships can influence your transaction entry, reporting, and overall system design.</p>

    <p>Whether you are an implementation consultant or a client stakeholder, this guide will give you a practical,
        holistic
        view of what these relationships actually mean for a real-life deployment.</p>

    <h2>Setting the Stage</h2>
    <p>A <strong>ledger</strong> in Oracle Cloud ERP is defined by the “4 C’s”:</p>
    <ul>
        <li><strong>C</strong>hart of accounts</li>
        <li><strong>C</strong>alendar (Accounting)</li>
        <li><strong>C</strong>urrency (Ledger)</li>
        <li><strong>C</strong>onvention (Accounting method/SLA)</li>
    </ul>
    <p>These four define how accounting is recorded and reported within that ledger.</p>
    
    

    <hr>

    <h2>Core Building Blocks</h2>
    <p>Before we get into the architecture behind the relationships, let's define the core components : what they mean
        to business teams, how they're represented in the Oracle ERP Cloud system, and the associated setups. </p>
    <table>
        <thead>
            <tr>
                <th>
                    Concept</th>
                <th>
                    Functional / Business Definition</th>
                <th>
                    What it means in Oracle Cloud ERP</th>
                <th>
                    Tied System Components &amp; Setups</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Ledger</td>
                <td>The accounting container that
                    defines how your corporate books are kept, ensuring fundamental rules like currency and calendar are
                    followed.</td>
                <td>It combines the 4 C’s (chart
                    of
                    accounts, calendar, currency, and accounting method) and acts as the repository holding all journals
                    and
                    balances tied to those specific settings.</td>
                <td>
                    <ul>
                        <li>Primary &amp; Secondary Ledgers</li>
                        <li>Reporting Currencies</li>
                        <li>Cross-Validation Rules (CVRs)</li>
                        <li>Ledger-Level Intercompany Balancing</li>
                    </ul>
                </td>
            </tr>
            <tr>
                <td>Legal
                    Entity
                    (LE)</td>
                <td>A registered company or legal
                    organization that can own assets, incur liabilities, enter into contracts, and produce statutory
                    financial statements.</td>
                <td>It represents what is
                    <strong>typically reported for statutory, regulatory, and tax purposes</strong>. Every LE must be
                    mapped
                    to at least one ledger to dictate where its books live.
                </td>
                <td>
                    <ul>
                        <li>Bank Accounts (Physical bank accounts are owned by the LE)</li>
                        <li>Tax Registrations &amp; Tax Rules</li>
                        <li>Statutory Reporting</li>
                        <li>Intercompany Rules (LE to LE)</li>
                    </ul>
                </td>
            </tr>
            <tr>
                <td>Balancing
                    Segment Value (BSV)</td>
                <td>A unique company code or
                    identifier used to ensure that all financial entries balance correctly for every distinct entity.
                </td>
                <td>A specific value in the
                    primary
                    balancing segment of your Chart of Accounts. Oracle uses BSVs to <strong>automatically infer which
                        legal
                        entity</strong> a transaction or journal line belongs to.</td>
                <td>
                    <ul>
                        <li>Journal Entry Balancing (Debits = Credits per BSV)</li>
                        <li>Legal Entity Mappings (Often a 1:1 or Many:1 mapping from BSV to LE)</li>
                    </ul>
                </td>
            </tr>
            <tr>
                <td>Business
                    Unit
                    (BU)</td>
                <td>An operational organization or
                    specific branch of the company that handles day-to-day transaction processing (like purchasing,
                    invoicing, or collections).</td>
                <td>It processes subledger
                    transactions in modules like Procurement, Payables, and Receivables. A BU is rigidly tied to a
                    primary
                    ledger and a <strong>default</strong> legal entity to automate the routing of accounting entries.
                </td>
                <td>
                    <ul>
                        <li>Procurement &amp; Requisition Organizations</li>
                        <li>Customer &amp; Supplier Site Assignments</li>
                        <li>Payables / Receivables Processing Options</li>
                        <li>Project Organizations</li>
                    </ul>
                </td>
            </tr>
        </tbody>
    </table>
    
    
    <div><figure><img src="/assets/images/blog/making-sense-of-ledger-legal-entity-bsv/image-1.png" alt="Screenshot 1" loading="lazy" /></figure></div><br /><br />
    
    https://docs.oracle.com/en/cloud/saas/financials/26a/faigl/overview.html
    <hr />

    <h2>Key Relationships</h2>
    <p>Oracle Cloud ERP uses four key configurations to relate ledgers, legal entities (LEs), balancing segment values
        (BSVs), and business units (BUs). Together, they control books and records, reporting slices, and how
        transactions
        validate and post.</p>

    <p>In the next sections, I'll explain how Oracle Cloud ERP connects ledgers, legal entities (LEs), balancing segment
        values (BSVs), and business units (BUs). Each relationship breaks down into five concise angles:</p>

    <ol>
        <li><strong>System config</strong> – How it's set up (tasks, rules, cardinality).</li>
        <li><strong>Functional/legal</strong> – What it means for business and compliance.</li>
        <li><strong>Reporting</strong> – What reports and analytics it enables.</li>
        <li><strong>Transaction flow</strong> – How transactions use it end-to-end.</li>
        <li><strong>Concrete example</strong> – Named scenario showing it in action.</li>
    </ol>

    <hr>

    <h3>1. Ledger ↔ Legal Entity</h3>

    <h4>1.1 System configuration angle</h4>
    <ul>
        <li>You define one or more legal entities, then assign them to a specific ledger in Accounting Configuration.
        </li>
        <li>The ledger carries calendar, currency, chart of accounts, and accounting method; mapping the legal entity
            tells
            Oracle that this legal entity uses this ledger’s rules.</li>
        <li>A single ledger can host multiple legal entities (if they share calendar/currency/COA).</li>
        <li>A single legal entity is normally assigned to one primary ledger for its statutory/local books, and can
            additionally be associated with secondary or reporting ledgers (for alternate accounting methods or
            currencies),
            but it is not designed to be linked to multiple different primary ledgers simultaneously.</li>
    </ul>

    <h4>1.2 Functional / legal angle</h4>
    <ul>
        <li>The legal entity is the “real company” in law; the ledger is its primary set of books.</li>
        <li>This mapping is what makes the ledger legally meaningful: it defines which ledger is used to satisfy
            statutory
            and tax obligations for that entity.</li>
        <li>It also defines legal boundaries inside that ledger so the system can identify when a transaction is
            crossing
            from one legal entity to another.</li>
    </ul>

    <h4>1.3 Reporting / analytics angle</h4>
    <ul>
        <li>Because legal entities are mapped to the ledger, you can produce statutory financial statements (B/S,
            P&amp;L,
            cash flow) by legal entity off that ledger’s balances.</li>
        <li>Consolidation, intercompany elimination, and local vs. corporate GAAP reporting all rely on knowing which
            legal
            entities are in which ledger.</li>
        <li>If you have secondary or reporting ledgers, they are also mapped to the same legal entity, giving parallel
            reporting views (for example, local GAAP vs. IFRS) for the same company.</li>
    </ul>

    <h4>1.4 End‑to‑end transactional flow</h4>
    <ul>
        <li>Upstream modules (AP, AR, Procurement, Projects, SCM) create transactions in a BU, which is tied to a
            primary
            ledger and legal entity.</li>
        <li>When the subledger journals are generated and transferred to GL, the system uses the ledger–legal entity
            mapping
            to post to the correct ledger books for that company.</li>
        <li>Intercompany processing leverages this mapping to produce intercompany entries when a transaction spans
            legal
            entities sharing the same ledger.</li>
    </ul>

    <h4>1.5 One concrete picture</h4>
    <ul>
        <li>Ledger: US_CORP_LEDGER (calendar: US_CAL, currency: USD, COA: CORP_COA, method: US GAAP).</li>
        <li>Legal entities: “US Corp Inc.” and “US Services LLC” both assigned to US_CORP_LEDGER.</li>
        <li>Result: both entities keep their statutory books in US_CORP_LEDGER; intercompany between them is handled
            inside
            this ledger, and entity‑level financials are generated from the same GL.</li>
    </ul>

    <hr>

    <h3>2. Legal Entity ↔ BSV (Balancing Segment Value)</h3>

    <h4>2.1 System configuration angle</h4>
    <ul>
        <li>You assign specific balancing segment values (company codes) to a legal entity in accounting configuration.
        </li>
        <li>This says: “These BSVs legally belong to this legal entity when used in this ledger.”</li>
        <li>Once you start assigning BSVs to legal entities in a ledger, you are expected to assign all primary BSVs for
            that ledger so the mapping is complete and consistent.</li>
        <li>Primary BSVs that represent real legal entities should be assigned via the legal entity; only BSVs that do
            not
            represent a legal entity are candidates to be assigned directly to the ledger as ledger‑only BSVs.</li>
    </ul>

    <h4>2.2 Functional / legal angle</h4>
    <ul>
        <li>The legal entity ↔ BSV mapping defines legal ownership of balances: which company code is which legal
            entity.
        </li>
        <li>It lets the system infer the legal entity from accounting data (company segment) even if the transaction
            didn’t
            explicitly carry the legal entity field.</li>
        <li>It provides the basis for correctly identifying intercompany: if a journal includes BSVs mapped to different
            legal entities, it is, by definition, an intercompany scenario.</li>
        <li>A single BSV should not represent multiple legal entities; one BSV → one LE is the intended design for
            statutory
            entities.</li>
    </ul>

    <h4>2.3 Reporting / analytics angle</h4>
    <ul>
        <li>Because each BSV is mapped to a legal entity, you can accurately report assets, liabilities, income, and
            expenses by legal entity using the GL balances.</li>
        <li>Consolidation rules can leverage these mappings to roll legal entities, or groups of their BSVs, into
            corp‑level
            hierarchies.</li>
        <li>Management reporting can slice by BSV (company) while still keeping a clean legal‑entity view for statutory
            purposes.</li>
    </ul>

    <h4>2.4 End‑to‑end transactional flow</h4>
    <ul>
        <li>A transaction (say, an AP invoice) posts with a certain BSV in its account combination.</li>
        <li>The system looks up that BSV’s mapping to identify the legal entity that owns the transaction, which may
            drive
            tax rules, intercompany rules, and compliance logic.</li>
        <li>If the journal lines contain BSVs belonging to different legal entities, intercompany accounting rules can
            automatically generate due to/from entries.</li>
        <li>In subledgers, once a legal entity is determined, only that LE’s BSVs (plus any ledger‑only BSVs, if allowed
            by
            design) should normally be valid on the balancing segment; using BSVs from different LEs on the same
            document
            can trigger intercompany accounting or validation errors, depending on setup.</li>
    </ul>

    <h4>2.5 One concrete picture</h4>
    <ul>
        <li>Legal entity “US Corp Inc.” is mapped to BSVs 101 and 102; “US Services LLC” is mapped to BSV 201.</li>
        <li>A journal using 101 and 102 is entirely within US Corp Inc. (no intercompany).</li>
        <li>A journal line with 101 (US Corp) and another line with 201 (US Services LLC) is recognized as crossing
            legal
            entities, triggering intercompany rules.</li>
        <li>Separately, a BSV 999 may be assigned only to the ledger (not to any LE) for corporate adjustments; journals
            using 999 are clearly non‑statutory and sit outside any legal entity’s books.</li>
    </ul>

    <hr>

    <h3>3. BSV ↔ Ledger</h3>

    <h4>3.1 System configuration angle</h4>
    <ul>
        <li>The ledger is configured with a chart of accounts, and you enable specific BSVs for use within that ledger.
        </li>
        <li>This is the technical relationship: which company codes are valid in this ledger at all.</li>
        <li>Some BSVs may be enabled in the ledger without being mapped to a legal entity (for example, top‑side
            adjustment
            or consolidation BSVs).</li>
    </ul>

    <h4>3.2 Functional / legal angle</h4>
    <ul>
        <li>The BSV ↔ ledger relationship by itself doesn’t define legal ownership; it just makes a BSV available for
            posting in that ledger.</li>
        <li>When combined with legal entity ↔ BSV mapping, it becomes legally meaningful; on its own it is more about
            design
            and control than law.</li>
        <li>You might intentionally keep some BSVs ledger‑only (no legal entity) for non‑statutory adjustments or
            corporate
            consolidation entities.</li>
    </ul>

    <h4>3.3 Reporting / analytics angle</h4>
    <ul>
        <li>This relationship determines which BSVs appear in that ledger’s balances and, therefore, in reports sourced
            only
            from that ledger.</li>
        <li>It allows separate ledgers to have different sets of company codes, which is useful for splitting regional
            books, separate regulatory environments, or special‑purpose books.</li>
        <li>For BSVs not tied to a legal entity, you can still report on them (for example, “Corp Adjustments”) but you
            don’t treat them as a legal entity for statutory purposes.</li>
    </ul>

    <h4>3.4 End‑to‑end transactional flow</h4>
    <ul>
        <li>When subledgers generate accounting, they post to the ledger’s valid BSVs; if a BSV isn’t enabled for that
            ledger, the combination fails validation.</li>
        <li>Posting, balancing, and trial balance extraction all operate only on the BSVs that are valid in that ledger.
        </li>
        <li>Intercompany logic still relies on the legal entity ↔ BSV mapping; the ledger ↔ BSV relationship just
            ensures
            the code is usable in that book.</li>
    </ul>

    <h4>3.5 One concrete picture</h4>
    <ul>
        <li>US_CORP_LEDGER has BSVs 101, 102, 201, and 999 enabled.</li>
        <li>101/102/201 are mapped to specific legal entities; 999 is a corporate adjustment BSV with no legal entity
            mapping.</li>
        <li>Journals can post to 999 in US_CORP_LEDGER for group‑level adjustments, but those balances are clearly
            non‑statutory and separate from the legal‑entity‑owned BSVs.</li>
    </ul>

    <hr>

    <h3>4. BU ↔ Legal Entity ↔ Ledger</h3>

    <h4>4.1 System configuration angle</h4>
    <ul>
        <li>Each business unit is configured with a primary ledger and a default legal entity.</li>
        <li>The default legal entity must itself be mapped to the ledger, and its BSVs must be available in that ledger.
        </li>
        <li>BUs can be allowed to process on behalf of multiple legal entities, but they still post to a single primary
            ledger and typically have one default legal entity for derivation.</li>
    </ul>

    <h4>4.2 Functional / legal angle</h4>
    <ul>
        <li>The BU is the operational “where work happens” (procurement org, AP org, etc.), while the legal entity is
            “who
            is legally on the hook.”</li>
        <li>The BU ↔ legal entity link tells the system which legal entity is normally obligated when that BU creates a
            transaction.</li>
        <li>The BU ↔ ledger link tells the system which books those transactions ultimately post into.</li>
    </ul>

    <h4>4.3 Reporting / analytics angle</h4>
    <ul>
        <li>You can analyze data by BU (operational view), by legal entity (statutory view), and by ledger (book view)
            because these are all connected.</li>
        <li>Shared service BUs can process for many legal entities while still posting to the correct ledger/BSV based
            on
            the legal entity derivation.</li>
        <li>This allows management to see performance per BU and at the same time satisfy statutory reporting per legal
            entity using the same underlying transactions.</li>
    </ul>

    <h4>4.4 End‑to‑end transactional flow</h4>
    <ul>
        <li>A user creates, for example, a PO in BU “US_PROC_BU”.</li>
        <li>The BU provides a default legal entity (say “US Corp Inc.”) and a primary ledger (US_CORP_LEDGER).</li>
        <li>When that PO becomes an AP invoice and accounting is created, the system derives: BU → legal entity → ledger
            →
            BSV, and posts the journal to the correct company code in the correct ledger.</li>
        <li>If the BU is allowed to act for multiple legal entities, specific setup or document attributes can override
            the
            default legal entity/BSV so that the right company is used.</li>
    </ul>

    <h4>4.5 One concrete picture</h4>
    <ul>
        <li>BU: US_PROC_BU
            <ul>
                <li>Primary ledger: US_CORP_LEDGER</li>
                <li>Default legal entity: US Corp Inc. (mapped to BSV 101, 102)</li>
            </ul>
        </li>
        <li>A buyer in US_PROC_BU raises a PO; legal entity defaults to US Corp Inc., and accounting goes to
            US_CORP_LEDGER
            with company 101.</li>
        <li>Later, the same BU processes a PO for US Services LLC (allowed via setup); the transaction’s legal entity is
            overridden to US Services LLC, and the final accounting uses BSV 201 in the same ledger.</li>
    </ul>


    
    <div>
        <div><figure><img src="/assets/images/blog/making-sense-of-ledger-legal-entity-bsv/image-2.png" alt="Screenshot 2" loading="lazy" /></figure></div><br /><br />
    </div>

    <hr />

    <h2>Design Considerations and Best Practices</h2>
    <p>During the initial requirements phase, it is beneficial for teams to carefully map out these relationships.
        Thoughtful planning early on can help avoid workarounds later. Here are some areas to keep in mind:</p>

    <ul>
        <li><strong>BSV Assignment (Ledger vs. LE):</strong> Once a BSV is assigned directly to a ledger (as a
            Ledger-Only BSV) and transactions are posted against it, reassigning it to a specific Legal Entity later can
            be
            restrictive and may impact historical data. A helpful question during design is: <em>"Will this
                entity ever need to produce standalone statutory financials?"</em> If so, it is generally recommended to
            assign it to an LE from day one.
        </li>
        <li><strong>Multiple BSVs per Legal Entity:</strong> A single Legal Entity can own multiple BSVs, but a single
            BSV
            is typically not shared across multiple Legal Entities. Doing so can impact the system's ability to
            automatically infer the statutory owner of a transaction, which may affect automated tax and intercompany
            rules.
        </li>
        <li><strong>Consolidating Business Units:</strong> Sometimes Business Units can be confused with Cost Centers or
            Departments. While an organization might have many departments, it's often best to keep BUs consolidated, as
            they primarily drive
            <em>transactional processing</em> (Procurement, AP). Departments are typically better suited for the Chart
            of
            Accounts.
        </li>
        <li><strong>Shared Services and Cross-Validation Rules (CVRs):</strong> If you design a Shared Services BU that
            processes invoices for five different Legal Entities, users will have access to all five LE's BSVs. It is
            important to
            consider implementing Cross-Validation Rules in the GL, so a user doesn't accidentally code a US Legal
            Entity
            invoice
            to a Canadian Cost Center, resulting in out-of-balance errors.</li>
    </ul>

    <hr />

    <h2>Tying It All Together: A Real-World Scenario</h2>
    <p>To see how this works in practice, let's look at a common implementation structure: <strong>The Shared Services
            Model</strong>.</p>

    <p>Imagine a global enterprise, Acme Corp, operating in North America.</p>
    <ul>
        <li><strong>The Ledger:</strong> They have a <em>North America Primary Ledger</em> (USD Currency, Corporate
            Calendar).</li>
        <li><strong>The Legal Entities:</strong> They have two statutory companies mapped to this ledger: <em>Acme
                US</em>
            and <em>Acme Canada</em>.</li>
        <li><strong>The BSVs:</strong> <em>Acme US</em> is assigned BSV <strong>10</strong>, and <em>Acme Canada</em> is
            assigned BSV <strong>20</strong>.</li>
        <li><strong>The Business Unit:</strong> They create a single <em>North America Shared Services BU</em> to handle
            all
            payables, setting <em>Acme US</em> as the default Legal Entity.</li>
    </ul>

    <p><strong>The Transaction:</strong><br />
        An Accounts Payable clerk logs in to process a backlog of invoices. They select the <em>North America Shared
            Services BU</em>. Because of the setup, the system immediately knows to route the accounting to the
        <em>North
            America Primary Ledger</em> and defaults the legal entity on the invoice to <em>Acme US</em> (which
        restricts
        the accounting string to BSV 10).
    </p>

    <p>However, the next invoice in the stack is from a Toronto-based supplier for the Canadian office.</p>

    <p>The clerk simply overrides the default and selects <em>Acme Canada</em> as the Legal Entity on the invoice
        header.
        Because of the <strong>LE ↔ BSV relationship</strong>, Oracle automatically knows that the accounting lines for
        this
        specific invoice must now use BSV <strong>20</strong>. Furthermore, the system applies Canadian tax rules
        (driven by
        the LE), even though the transaction was entered through a unified North American BU.</p>

    <p>When month-end arrives, statutory reporting is clean. The system easily separates Acme US (BSV 10) from Acme
        Canada
        (BSV 20) to generate distinct legal entity financials, while operational leaders can run a single report on the
        <em>North America Shared Services BU</em> to see total AP productivity.
    </p>

    <hr />

    <h2>Conclusion</h2>
    <p>Establishing clear relationships between your Ledgers, Legal Entities, BSVs, and Business Units forms a strong
        foundation for your ERP strategy. A thoughtful design can help reduce cross-validation issues, streamline
        intercompany
        accounting, and provide a clear path from operational entry (BU) up to statutory reporting (LE/Ledger). Taking
        the
        time to map
        these out early is often highly beneficial for long-term system health.</p>

    <p><em>Additional resources:<br />
            Oracle documentation on ledgers, legal entities, BSVs, and business
            units:&nbsp;</em><i>https://docs.oracle.com/en/cloud/saas/applications-common/26a/facia/ledgers-legal-entities-balancing-segments-and-business-units.html</i>
    </p>
