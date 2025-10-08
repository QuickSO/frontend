import { Table,Space } from 'antd';
import React from 'react';
const columns = [
  {
    title: 'SrNo',
    dataIndex: 'srno',
    sorter: {
        compare: (a, b) => a.srno - b.srno,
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
    dataIndex: 'DT',
    sorter: {
      compare: (a, b) => a.DT - b.DT,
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
    srno: '1',
    invoice: 98,
    DT: "3/02/22",
    partlyDetails: "xy/ty/88",
    GrandTotal: 70,
  },
  {
    key: '2',
    srno: '2',
    invoice: 98,
    DT: "3/07/22",
    partlyDetails: "kk/hh/65.grobr",
    GrandTotal: 780,
  },
  {
    key: '3',
    srno: '3',
    invoice: 98,
    DT:" 2/04/22",
    partlyDetails:  "kk/hh/65.grobr",
    GrandTotal: 400,
  },
  {
    key: '4',
    srno: '4',
    invoice: 88,
    DT: "11/08/22",
    partlyDetails:  "kk/hh/65.grobr",
    GrandTotal: 170,
  },
];

const onChange = (pagination, filters, sorter, extra) => {
  console.log('params', pagination, filters, sorter, extra);
};

const InvoiceCreate = () => <Table style={{overflow: "auto"}} columns={columns} dataSource={data} onChange={onChange} />;

export default InvoiceCreate;