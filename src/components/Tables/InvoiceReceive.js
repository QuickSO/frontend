import { Table,Space } from 'antd';
import React from 'react';
const columns = [
  {
    title: 'SrNo',
    dataIndex: 'srNo',
    sorter: {
      compare: (a, b) => a.srNo - b.srNo,
      multiple: 3,
    },
  },
  {
    title: 'Invoice Number',
    dataIndex: 'invoice',
    sorter: {
      compare: (a, b) => a.invoice - b.invoice,
      multiple: 3,
    },
  },
  {
    title: 'DateTime',
    dataIndex: 'dt',
    sorter: {
      compare: (a, b) => a.dt - b.dt,
      multiple: 2,
    },
  },
  {
    title: 'Partly Details',
    dataIndex: 'partlyDetails',
    sorter: {
      compare: (a, b) => a.partlyDetails - b.partlyDetails,
      multiple: 1,
    },
  },
  {
    title: 'Grand Total',
    dataIndex: 'GrandTotal',
    sorter: {
      compare: (a, b) => a.GrandTotal - b.GrandTotal,
      multiple: 1,
    },
  },
  {
    title: 'Action',
    key: 'action',
    render: (_, record) => (
      <Space size="middle">
        
        <a>Hide</a>
      </Space>
    ),
  },
];
const data = [
  {
    key: '1',
    srNo: '1 ',
    invoice: 98,
    dt: "3/02/22",
    partlyDetails: "xy/ty/88",
    GrandTotal: 790,
  },
  {
    key: '2',
    srNo: '02',
    invoice: 87,
    dt: "3/07/22",
    partlyDetails: "kk/hh/65.grobr",
    GrandTotal: 480,
  },
  {
    key: '3',
    srNo: '3',
    invoice: 66,
    dt:" 2/04/22",
    partlyDetails:  "kk/hh/65.grobr",
    GrandTotal: 100,
  },
 
];

const onChange = (pagination, filters, sorter, extra) => {
  console.log('params', pagination, filters, sorter, extra);
};

const InvoiceReceive = () => <Table style={{overflow: "auto"}} columns={columns} dataSource={data} onChange={onChange} />;

export default InvoiceReceive;