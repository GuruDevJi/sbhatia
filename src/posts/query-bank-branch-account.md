---
title: "Query : Bank | Branch | Account"
date: 2019-10-01
labels:
  - oracle-erp
  - technical
summary: "Oracle Fusion Cloud ERP SQL query reference for Bank | Branch | Account."
---
Bank:  CE_INDEX_BANKS

Branch:  CE_INDEX_BANK_BRANCHES

Account:  CE_BANK_ACCOUNTS

______

```sql
SELECT

BANK.BANK_PARTY_ID,

BANK.BANK_NAME,

BRANCH.PARTY_ID,

BRANCH.BANK_PARTY_ID,

BRANCH.BANK_BRANCH_NAME,

BRANCH.BRANCH_NUMBER,

ACCOUNT.BANK_ACCOUNT_ID,

ACCOUNT.BANK_ACCOUNT_NAME,

ACCOUNT.BANK_BRANCH_ID

ACCOUNT.BANK_ID

FROM

CE_INDEX_BANKS BANK,

CE_INDEX_BANK_BRANCHES BRANCH,

CE_BANK_ACCOUNTS, ACCOUNT

WHERE

BANK.BANK_PARTY_ID = BRANCH.BANK_PARTY_ID

BANK.BANK_PARTY_ID = ACCOUNT.BANK_ID

BRANCH.BRANCH_PARTY_ID = ACCOUNT.BANK_BRANCH_ID
```

### References
- [CE_INDEX_BANKS](https://docs.oracle.com/en/cloud/saas/financials/19a/oedmf/CE_INDEX_BANKS-tbl.html)
- [CE_INDEX_BANK_BRANCHES](https://docs.oracle.com/en/cloud/saas/financials/19a/oedmf/CE_INDEX_BANK_BRANCHES-tbl.html)
- [CE_BANK_ACCOUNTS](https://docs.oracle.com/en/cloud/saas/financials/19a/oedmf/CE_BANK_ACCOUNTS-tbl.html)
