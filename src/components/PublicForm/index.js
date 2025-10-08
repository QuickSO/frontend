import React from "react";
import { Helmet } from "react-helmet";
import moment from "moment";
import _ from "lodash";
import { Input, DatePicker, Row, Col, Button } from "antd";

const CELLS_PER_ROW = 3;
const { TextArea } = Input;

const PublicForm = ({ config, data = {} }) => {
  const formData = _.chunk(config?.components, CELLS_PER_ROW);

  return (
    <div style={styles.container}>
      <Helmet>
        <title>{config?.pageTitle}</title>
      </Helmet>

      <div className="public-form-header">
        <table
          cellPadding={0}
          cellSpacing={0}
          style={{
            width: "100%",
            border: "0px solid #ddd",
            marginBottom: "10px",
          }}
        >
          <tr>
            <td
              className="text-center"
              style={{
                background:
                  "url(/images/form-header-left.jpeg) no-repeat top left",
                backgroundSize: "80%",
              }}
            >
              <img
                title="QuickSO"
                src="/images/form-header-logo.png"
                alt="QuickSO"
                style={{
                  height: "75px",
                  width: "auto",
                  objectFit: "contain",
                  margin: "0 auto",
                }}
              />
            </td>

            <td
              style={{
                background:
                  "url(/images/form-header-right.jpeg) no-repeat top left",
                backgroundSize: "100%",
              }}
            >
              <table
                cellPadding={0}
                cellSpacing={0}
                style={{
                  width: "100%",
                  border: "0px solid #ddd",
                  marginBottom: "0px",
                }}
              >
                <tbody>
                  <tr>
                    <td colSpan={2} style={{ borderBottom: "2px dashed #ddd" }}>
                      <h1
                        className="text-left"
                        style={{
                          color: "#ffffff",
                          fontSize: "30px",
                          padding: "20px 20px",
                          textTransform: "uppercase",
                          margin: 0,
                        }}
                      >
                        {config?.title}
                      </h1>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <h2
                        className="text-left"
                        style={{
                          color: "#ffffff",
                          fontSize: "16px",
                          padding: "10px 20px",
                          fontWeight: 300,
                        }}
                      >
                        Serial Number
                        <br />
                        <b>{data?.uid}</b>
                      </h2>
                    </td>

                    <td>
                      <h2
                        className="text-left"
                        style={{
                          color: "#ffffff",
                          fontSize: "16px",
                          padding: "10px 20px",
                          fontWeight: 300,
                        }}
                      >
                        Date
                        <br />
                        <b>{moment().format("DD-MM-YYYY, HH:mm")}</b>
                      </h2>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </table>
      </div>

      <div className="public-form-body">
        <div className="public-form-section">
          <h2 className="public-form-section-title">General Information</h2>

          <table
            cellPadding={0}
            cellSpacing={0}
            style={{
              width: "100%",
              border: "0px solid #ddd",
              marginBottom: 24,
            }}
          >
            {formData?.map((dataRow) => (
              <tr>
                <td colSpan={2}>
                  <table
                    style={{
                      width: "100%",
                      border: "0px solid #ddd",
                      margin: "0px",
                    }}
                  >
                    <tbody>
                      <tr>
                        {dataRow?.map((component) => (
                          <td
                            style={{
                              borderBottom: "1px dashed #ddd",
                              width: "20%",
                              padding: "12px 0",
                            }}
                          >
                            <h2 className="text-bold">{component?.label}</h2>
                            <h2 className="h2_value">
                              {component?.component === "editor" && (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: data?.[component?.name] || "",
                                  }}
                                ></div>
                              )}

                              {data?.[component?.name]}
                            </h2>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            ))}
          </table>
        </div>

        <div className="public-form-section">
          <h2 className="public-form-section-title">Material Items</h2>

          <table className="public-form-table">
            <tr>
              <th>No.</th>
              <th>Material Group</th>
              <th>Material Item</th>
              <th>Delivery Date</th>
              <th>Price</th>
              <th style={{ width: "30%" }}>Remarks</th>
            </tr>

            <tbody>
              <tr>
                <td className="text-center text-bold">1</td>
                <td>Material Group #1</td>
                <td>Material Item #1</td>
                <td>
                  <DatePicker
                    placeholder="Select Date"
                    style={styles.datePicker}
                  />
                </td>
                <td>
                  <Input placeholder="Enter Price" />
                </td>
                <td>
                  <Input placeholder="Enter Remarks" />
                </td>
              </tr>

              <tr>
                <td className="text-center text-bold">2</td>
                <td>Material Group #2</td>
                <td>Material Item #2</td>
                <td>
                  <DatePicker
                    placeholder="Select Date"
                    style={styles.datePicker}
                  />
                </td>
                <td>
                  <Input placeholder="Enter Price" />
                </td>
                <td>
                  <Input placeholder="Enter Remarks" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <Row gutter={24}>
          <Col span={12}>
            <div className="public-form-section">
              <h2 className="public-form-section-title">Terms & Conditions</h2>

              <table className="public-form-table">
                <tr>
                  <th>No.</th>
                  <th>Content</th>
                  {/* <th>Remarks</th> */}
                </tr>

                <tr>
                  <td className="text-center text-bold">1</td>
                  <td>Term #1</td>
                  {/* <td>
                    <Input placeholder="Enter Remarks" />
                  </td> */}
                </tr>
              </table>

              <TextArea placeholder="Enter Remarks" />
            </div>
          </Col>

          <Col span={12}>
            <div className="public-form-section">
              <h2 className="public-form-section-title">Payment Schedules</h2>

              <table className="public-form-table">
                <tr>
                  <th>No.</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>

                <tr>
                  <td className="text-center text-bold">1</td>
                  <td>01-01-2022</td>
                  <td>$1000</td>
                </tr>
              </table>

              <TextArea placeholder="Enter Remarks" />
            </div>
          </Col>
        </Row>

        <div className="public-form-section" style={{ marginTop: 24 }}>
          <Button type="primary">Submit</Button>
        </div>

        <div className="public-form-section">
          <table style={{ width: "100%" }}>
            <tfoot>
              {/* <tr>
                <td>
                  <h2 className="h2_heading" style={{ margin: 32 }}>
                    Prepared By
                  </h2>
                </td>

                <td>
                  <h2 className="h2_heading text-right" style={{ margin: 32 }}>
                    Verified By
                  </h2>
                </td>
              </tr> */}

              {/* <tr>
                <td colSpan={2} className="text-center">
                  <div className="bar-code-container">
                    <Barcode value={data?.uid} />
                  </div>
                </td>
              </tr> */}

              <tr>
                <td colSpan={2}>
                  <div
                    style={{
                      background:
                        "url(/images/form-line.png) no-repeat center center",
                      backgroundAttachment: "cover",
                      backgroundSize: "100%",
                      height: "35px",
                      width: "100%",
                      marginTop: "24px",
                      marginBottom: "10px",
                    }}
                  />
                </td>
              </tr>

              <tr className="text-center" style={{ fontSize: "14px" }}>
                <td className="text-left" style={{ padding: "5px 0px" }}>
                  <img
                    title="QuickSO"
                    src="/images/form-logo.png"
                    alt="QuickSO"
                    style={{ height: "50px", width: "auto" }}
                  />
                </td>
                <td
                  className="text-right"
                  style={{ padding: "5px 0px", fontSize: "16px" }}
                >
                  Copyright © 2022, All Rights Reserved by QuickSO
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: "white",
  },
  datePicker: {
    width: "100%",
  },
};

export default PublicForm;
