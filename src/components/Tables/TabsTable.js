import { Tabs, Select, Input } from "antd";
import React from "react";
import InvoiceCreate from "./InvoiceCreate";
import InvoiceReceive from "./InvoiceReceive";
const { TabPane } = Tabs;
const onChange = (key) => {
  console.log(key);
};

const { Option } = Select;

const handleChange = (value) => {
  console.log(value); 
};
const TabsTable = () => {
  return (
    <>
      <Tabs defaultActiveKey="1" onChange={onChange}>
      <TabPane tab="Invoice Create" key="1">
          <div
            style={styles.border}
          >
            <div
              style={styles.labelsContainer}
            >
              <div style={styles.flexProperty}>
                <p style={styles.PTag}>
                  show
                </p>
                <Select
                  labelInValue
                  defaultValue={{
                    value: "10",
                    label: "10",
                  }}
                  style={{
                    width: 70,
                  }}
                  onChange={handleChange}
                >
                  <Option value="20">20</Option>
                  <Option value="05">05</Option>
                  <Option value="50">50</Option>
                  <Option value="30">30</Option>
                </Select>
                <p style={styles.PTag}>entries</p>
              </div>
              <div style={styles.flexProperty}>
                <p style={styles.PTag}>Search:</p>
                <Input placeholder="" />
              </div>
            </div>
            <InvoiceCreate/>
          </div>
        </TabPane>
        <TabPane tab="Invoice Received" key="2">
          <div
            style={styles.border}
          >
            <div
              style={styles.labelsContainer}
            >
              <div style={styles.flexProperty}>
                <p style={styles.PTag}>
                  show
                </p>
                <Select
                  labelInValue
                  defaultValue={{
                    value: "10",
                    label: "10",
                  }}
                  style={{
                    width: 70,
                  }}
                  onChange={handleChange}
                >
                  <Option value="20">20</Option>
                  <Option value="05">05</Option>
                  <Option value="50">50</Option>
                  <Option value="30">30</Option>
                </Select>
                <p style={styles.PTag}>entries</p>
              </div>
              <div style={styles.flexProperty}>
                <p style={styles.PTag}>Search:</p>
                <Input placeholder="" />
              </div>
            </div>
            <InvoiceReceive />
          </div>
        </TabPane>
      </Tabs>
    </>
  );
};
const styles = {
    PTag:{
        margin: "0px 7px",
        fontSize:"16px"
    },
    border:{
        padding: " 10px 15px ",
        borderTop: " 1px solid #cf6c58",
    },
    labelsContainer:{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        marginBottom:"1rem"
    },
    flexProperty:{
        display: "flex", alignItems: "center"
    }
}
export default TabsTable;
