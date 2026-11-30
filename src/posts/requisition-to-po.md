---
title: "Query : Requisition to PO"
date: 2019-10-01
labels:
  - oracle-erp
  - technical
summary: "Oracle Fusion Cloud ERP SQL query reference for Requisition to PO."
---
PO_HEADERS_ALL

PO_LINES_ALL

PO_DISTRIBUTIONS_ALL

POR_REQUISITION_HEADERS_ALL

POR_REQUISITION_LINES_ALL

POR_REQ_DISTRIBUTIONS_ALL

```sql
select

prh.requisition_number,

prl.requisition_header_id,

prl.requisition_line_id,

prd.distribution_id,

prd.attribute12 "REQ A12"

from

POR_REQ_DISTRIBUTIONS_ALL prd,

por_requisition_headers_all prh,

por_requisition_lines_all prl

where

prh.requisition_header_id = prl.requisition_header_id and

prl.requisition_line_id = prd.requisition_line_id and

prh.requisition_number = '10010035498';
```

### References
- [PO_HEADERS_ALL](https://docs.oracle.com/en/cloud/saas/procurement/18b/oedmp/PO_HEADERS_ALL-tbl.html)
- [PO_LINES_ALL](https://docs.oracle.com/en/cloud/saas/procurement/18b/oedmp/PO_LINES_ALL-tbl.html)
- [PO_DISTRIBUTIONS_ALL](https://docs.oracle.com/en/cloud/saas/procurement/18b/oedmp/PO_DISTRIBUTIONS_ALL-tbl.html)
- [POR_REQUISITION_HEADERS_ALL](https://docs.oracle.com/en/cloud/saas/procurement/19c/oedmp/self-service-procurement.html#porrequisitionheadersall-19453)
- [POR_REQUISITION_LINES_ALL](https://docs.oracle.com/en/cloud/saas/procurement/19c/oedmp/self-service-procurement.html#porrequisitionlinesall-13826)
- [POR_REQ_DISTRIBUTIONS_ALL](https://docs.oracle.com/en/cloud/saas/procurement/19c/oedmp/self-service-procurement.html#porreqdistributionsall-12257)
