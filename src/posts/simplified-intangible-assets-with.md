---
title: "Simplified Intangible Assets with Oracle Cloud Assets with Daily Rate Calendar"
date: 2026-05-31
labels:
  - oracle-erp
summary: "End-to-end guide to configuring and managing intangible assets in Oracle Fusion Cloud Assets using a daily rate calendar, custom books, and SLA rules."
---
<div>
        <h1>Managing Intangible Assets in Oracle Cloud ERP: Beyond Tangible Setup</h1>

        <div>
            <h2>Table of Contents</h2>
            <ol>
                <li><a href="#introduction">Introduction</a></li>
                <li><a href="#why-use">Why Use Fixed Assets for Intangibles?</a></li>
                <li><a href="#prerequisites">Prerequisites</a></li>
                <li><a href="#configuration">Configuration Steps</a>
                    <ul>
                        <li><a href="#config-calendar">4.1 Set Up the Daily Asset Calendar & Prorate Calendar</a></li>
                        <li><a href="#config-book">4.2 Create the Intangible Asset Book</a></li>
                        <li><a href="#config-cat-values">4.3 Create Asset Category Values (Major & Minor)</a></li>
                        <li><a href="#config-categories">4.4 Create Asset Categories with GL Account Defaults</a></li>
                        <li><a href="#config-depreciation">4.5 Add Depreciation Methods for Specific Lives</a></li>
                        <li><a href="#config-sla">4.6 Update SLA Account Rules (including Unplanned Depreciation)</a>
                        </li>
                    </ul>
                </li>
                <li><a href="#operations">Day-to-Day Operations: The Intangible Asset Lifecycle</a>
                    <ul>
                        <li><a href="#op-add">5.1 Adding a New Intangible Asset</a></li>
                        <li><a href="#op-write-down">5.2 Writing Down Net Book Value (Unplanned Depreciation)</a></li>
                        <li><a href="#op-adjust">5.3 Adjusting Intangible Asset Life</a></li>
                        <li><a href="#op-retire">5.4 Retiring an Intangible Asset</a></li>
                    </ul>
                </li>
                <li><a href="#calculation">How Oracle Calculates Daily Amortization</a></li>
                <li><a href="#lessons">Lessons Learned & Tips</a></li>
                <li><a href="#conclusion">Conclusion</a></li>
            </ol>
        </div>

        <hr>

        <h2 id="introduction">1. Introduction</h2>
        <p>When organizations think of Oracle Cloud ERP Fixed Assets, they typically picture tangible assets: buildings,
            computers, and office equipment. However, tracking intangible assets—like Investor Management Agreements
            (IMA), Investor Interest Rights (IIR), trademarks, and goodwill—is equally important.</p>
        <p>A common pitfall is that companies track these intangibles in manually maintained Excel spreadsheets. This
            leads to a monthly chore where someone has to calculate amortization and manually upload journal entries to
            book to the General Ledger. This process is error-prone, lacks scalability, and has limited system controls.
            In this post, we explore how you can leverage Oracle Fixed Assets to fully automate your intangible
            amortization process.</p>

        <h2 id="why-use">2. Why Use Fixed Assets for Intangibles?</h2>
        <p>Oracle Fixed Assets isn't restricted to physical property. By extending its capabilities, you gain
            significant benefits for intangibles:</p>
        <ul>
            <li><strong>Automated Amortization:</strong> Stop relying on Excel formulas. Oracle computes the exact
                expense automatically based on defined rules.</li>
            <li><strong>GL Integration:</strong> Seamlessly post journal entries using standard Subledger Accounting
                (SLA).</li>
            <li><strong>Audit Trail and Lifecycle Management:</strong> Track additions, write-downs, life adjustments,
                and retirements entirely within the system with robust reporting.</li>
            <li><strong>Daily Amortization vs. Monthly Depreciation:</strong> Unlike typical assets that might use a
                standard monthly depreciation, intangible schedules often require a strict daily amortization rate,
                calculated based on exact start dates and total lifespan.</li>
        </ul>

        <h2 id="prerequisites">3. Prerequisites</h2>
        <p>Before beginning the configuration, ensure you have:</p>
        <ul>
            <li>An existing Fixed Assets foundation (e.g., your primary corporate book is already up and running).</li>
            <li>Your Fiscal Year Calendar extended far enough into the future to cover the longest intangible asset
                lives (for instance, extending out to 2041).</li>
            <li>A firm understanding of your General Ledger account structure, specifically where you intend to map
                intangible cost, accumulated amortization, and amortization expense.</li>
        </ul>

        <h2 id="configuration">4. Configuration Steps</h2>

        <h3 id="config-calendar">4.1 Set Up the Daily Asset Calendar & Prorate Calendar</h3>
        <p>To support a precise daily amortization calculation, load a daily asset calendar and a daily prorate
            calendar. This ensures Oracle allocates exact daily rates rather than broad monthly estimates.</p>


        <h3 id="config-book">4.2 Create the Intangible Asset Book</h3>
        <p>Configure a dedicated asset book specifically for intangibles (e.g.,
            <code>Corporate Intangibles Book</code>). Isolating intangibles in their own book allows you to apply unique
            rules, conventions, and reporting without impacting the accounting of your tangible fixed assets.</p>

        <h3 id="config-cat-values">4.3 Create Asset Category Values (Major & Minor)</h3>
        <p>Set up your category segments to properly classify the types of intangibles. For instance:</p>
        <ul>
            <li><strong>Major Category:</strong> Intangible Assets</li>
            <li><strong>Minor Categories:</strong> IMA, IIR, and Trademark</li>
        </ul>

        <h3 id="config-categories">4.4 Create Asset Categories with GL Account Defaults</h3>
        <p>Link your major and minor categories to create full asset categories in the system. During this step, you
            will specify the default GL accounts (Cost, Accumulated Depreciation, and Depreciation Expense) for each
            specific combination.</p>

        <h3 id="config-depreciation">4.5 Add Depreciation Methods for Specific Lives</h3>
        <p>If your intangibles have unique or very specific lifespans, you must create matching depreciation methods in
            Oracle. Examples could include: <code>16 Years / 5 Months</code> or <code>0 Years / 10 Months</code>. This
            ensures Oracle knows exactly how many periods over which to spread the cost.</p>

        <h3 id="config-sla">4.6 Update SLA Account Rules (including Unplanned Depreciation)</h3>
        <p>Subledger Accounting (SLA) rules need to be updated so that the journal entries hit the correct segments
            (Department, Project, Vendor, Fund Code). Importantly, create a new Subledger Journal Entry Rule Set for
            <strong>Unplanned Depreciation</strong>. This rule set is crucial when you need to write down the remaining
            Net Book Value of an intangible asset.</p>

        <h2 id="operations">5. Day-to-Day Operations: The Intangible Asset Lifecycle</h2>

        <h3 id="op-add">5.1 Adding a New Intangible Asset</h3>
        <p>When a new intangible is acquired, navigate to the Add Asset task within your Intangibles Book. You provide
            the cost, expense account, and the "In Service Date" (the amortization start date). In the financial details
            section, assign the exact life (Years and Months). Oracle then calculates the amortization amounts
            automatically going forward.</p>

        <h3 id="op-write-down">5.2 Writing Down Net Book Value (Unplanned Depreciation)</h3>
        <p>If an intangible loses value or needs a sudden write-down, use the <strong>Enter Unplanned
                Depreciation</strong> feature in the Adjust Assets task. By entering the exact remaining Net Book Value
            as unplanned depreciation, Oracle expenses the remaining amount immediately. Remember to run depreciation
            afterward to reflect the update in the current period.</p>

        <h3 id="op-adjust">5.3 Adjusting Intangible Asset Life</h3>
        <p>Sometimes the life of the amortization schedule needs adjustment after being placed in service. Using the
            "Change Financial Details" button, update the Life in Years and Life in Months. You can choose to "Amortize"
            the adjustment (spreading the change over the remaining life) or let Oracle book a catch-up adjustment in
            the current period.</p>

        <h3 id="op-retire">5.4 Retiring an Intangible Asset</h3>
        <p>When an intangible expires or is sold, you use the Retire Assets task. Enter the retirement date and the cost
            being retired. Oracle automatically reverses the asset cost and accumulated amortization balances through
            Create Accounting.</p>

        <h2 id="calculation">6. How Oracle Calculates Daily Amortization</h2>
        <p>It's important to understand how Oracle approaches the math compared to a manual Excel spreadsheet. In an
            Excel sheet, you typically have explicit start and end dates. Oracle does not use an explicit end date;
            instead, it uses the total months of life.</p>
        <p>Here is how Oracle calculates the daily amortization amount:</p>
        <ol>
            <li><strong>Monthly Amortization Base:</strong> <code>Cost ÷ Total Amortization Months</code></li>
            <li><strong>Annualized Amortization Amount:</strong> <code>Monthly Base × 12</code> (Oracle annualizes it
                because there is no fixed end date).</li>
            <li><strong>Daily Amortization Amount:</strong> <code>Annual Amortization ÷ Days in Year (365 or 366)</code>
            </li>
            <li><strong>Monthly Amortization for the Period:</strong>
                <code>Daily Amortization × Number of Days in the current period</code></li>
        </ol>

        <div>
            <strong>End-to-End Formula:</strong><br><br>
            <code>Monthly Amortization = [(Cost ÷ Total Months × 12) ÷ Days in Year] × Days in Period</code>
        </div>

        <div>
            <strong>Note:</strong> Due to this daily prorate method, there may be slight period-to-period differences
            compared to a flat monthly Excel calculation. However, the total amortization over the life of the asset is
            identical.
        </div>

        <h2 id="lessons">7. Lessons Learned & Tips</h2>
        <ul>
            <li><strong>SLA Rule Gotcha:</strong> When testing Unplanned Depreciation, ensure that the Accumulated
                Depreciation account properly derives all required segments (like Department, Project, and Fund Code)
                from the Depreciation Expense Account. Without this custom SLA rule, your write-downs may hit incorrect
                default accounts.</li>
            <li><strong>Custom Depreciation Methods:</strong> Don't forget that if the combination of "Life in Years"
                and "Life in Months" does not already exist, you must configure it in Oracle before you can assign it to
                an asset.</li>
            <li><strong>Testing is Crucial:</strong> Perform thorough unit testing followed by robust UAT testing. Make
                sure to test every lifecycle event (addition, write-down, life adjustment, retirement) to validate the
                accounting entries generated by Create Accounting.</li>
        </ul>

        <h2 id="conclusion">8. Conclusion</h2>
        <p>Migrating intangible asset tracking from Excel to Oracle Cloud ERP Fixed Assets transforms a manual, risky
            process into a fully automated, auditable system. By setting up a dedicated Intangible Asset Book,
            establishing clear daily amortization rules, and mapping out the full asset lifecycle, your finance team can
            ensure precise, system-controlled journal entries every month. If your organization is burdened by complex
            amortization spreadsheets, this setup provides a robust path forward.</p>

    </div>
