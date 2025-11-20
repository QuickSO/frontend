import React, { useEffect, useRef, useState } from "react";
import {
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import {
  Table,
  Space,
  Button,
  PageHeader,
  Breadcrumb,
  Tooltip,
  Modal,
  Select,
} from "antd";
import ColumnSelector from "../ColumnSelector";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import _ from "lodash";
import { ImFilePdf } from "react-icons/im";
import pdfMake from "pdfmake/build/pdfmake";
import { axios } from "../../../../App";
import html2canvas from "html2canvas";
import { DownloadTableExcel } from "react-export-table-to-excel";
import { STRAPI_URL } from "../../../../constants";
import moment from "moment";

// Initialize pdfMake fonts safely
try {
  const pdfFonts = require("pdfmake/build/vfs_fonts");
  pdfMake.vfs = pdfFonts?.pdfMake?.vfs || pdfFonts;
} catch (e) {
  console.warn("pdfMake fonts not loaded");
}

const { Option } = Select;

const ReportDataTable = ({
  data,
  taskData,
  columns,
  config,
  loading,
  pagination,
  actions,
  report_name = null,
  buttons = {},
  onBack = null,
  Toolbar = null,
  projects_data = null,
  projects_column = null,
  task_images,
  use_handlePrint = false,
  searchValues = null,
  handleRowClick = () => {},
}) => {
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [letterheadFileName, setLetterheadFileName] = useState("");
  const [showsModal, setShowsModal] = useState(false);
  const [letterheads, setLetterheads] = useState([]);
  const tableRef = useRef(null);
  const excelRef = useRef(null);

  const componentRef = useRef();
  const componentRef2 = useRef();

  const selectColumn = (dataIndex) => {
    if (selectedColumns?.indexOf(dataIndex) > -1) {
      setSelectedColumns((prev) => prev?.filter((item) => item !== dataIndex));
    } else {
      setSelectedColumns((prev) => prev?.concat(dataIndex));
    }
  };

  const renderButtons = () => {
    if (!_.isEmpty(buttons)) {
      return buttons;
    } else {
      return [
        <Tooltip placement="top" title="Add new item" key="add">
          <Button icon={<PlusOutlined />} onClick={actions?.onAdd} />
        </Tooltip>,
        <Tooltip placement="top" title="Refresh" key="refresh">
          <Button icon={<ReloadOutlined />} onClick={actions?.onRefresh} />
        </Tooltip>,
      ];
    }
  };

  const fetchLetterheads = async () => {
    try {
      const resp = await axios.get(`/letterheads?populate=*`);
      if (resp?.data?.data?.length > 0) {
        const results = resp?.data?.data?.map((record, index) => {
          const fileName =
            record?.attributes?.image_file?.data?.attributes?.url?.split(
              "/"
            )[2] || "";
          if (index === 0) setLetterheadFileName(fileName);
          return {
            id: record?.id,
            name: record?.attributes?.name,
            file_name: fileName,
          };
        });
        setLetterheads(results);
      }
    } catch (error) {}
  };

  // Modern PDF generation using pdfMake
  const downloadPDF = async () => {
    try {
      // Capture charts as images
      let barImgData = null;
      let pieImgData = null;
      let pieImgData2 = null;

      const barGraph = document.getElementById("barGraph");
      const pieChart = document.getElementById("pieChart");
      const pieChart2 = document.getElementById("pieChart2");

      if (barGraph) {
        const canvas = await html2canvas(barGraph, { useCORS: true, scale: 2 });
        barImgData = canvas.toDataURL("image/png");
      }
      if (pieChart) {
        const canvas = await html2canvas(pieChart, { useCORS: true, scale: 2 });
        pieImgData = canvas.toDataURL("image/png");
      }
      if (pieChart2) {
        const canvas = await html2canvas(pieChart2, {
          useCORS: true,
          scale: 2,
        });
        pieImgData2 = canvas.toDataURL("image/png");
      }

      // Get letterhead image
      let headerB64 = null;
      try {
        const headerResp = await axios.get(
          `/utils/image-to-base64?file_name=${letterheadFileName}`
        );
        if (headerResp?.data?.success) headerB64 = headerResp?.data?.data;
      } catch (e) {
        headerB64 = null;
      }

      // Prepare table data
      const filteredColumns = config?.columns?.filter(
        (column) => column?.title !== "Actions"
      );

      // Table header
      const tableHeader = filteredColumns?.map((column) => ({
        text: column?.title,
        style: "tableHeader",
        alignment: "center",
        bold: true,
      }));

      // Table body
      const tableBody = data?.map((record) => {
        return filteredColumns?.map((column) => {
          let value = record?.[column?.dataIndex];

          if (column?.references) {
            if (typeof column?.references?.fieldName === "function") {
              const transformer = column?.references?.fieldName;
              value = transformer(record) || "N/A";
            } else {
              value =
                record?.[column?.dataIndex]?.data?.attributes?.[
                  column?.references?.fieldName
                ] || "N/A";
            }
          }

          // Handle null/undefined
          if (value === null || value === undefined || value === "") {
            value = "-";
          }

          return {
            text: String(value),
            style: "tableCell",
            alignment: "center",
          };
        });
      });

      // Build document content
      const docContent = [];

      // Add letterhead if available
      if (headerB64) {
        docContent.push({
          image: headerB64,
          width: 550,
          alignment: "center",
          margin: [0, 0, 0, 20],
        });
      }

      // Add date range if available
      if (
        searchValues &&
        (searchValues?.start_date || searchValues?.end_date)
      ) {
        docContent.push({
          table: {
            widths: ["*"],
            body: [
              [
                {
                  text: `${
                    searchValues?.start_date
                      ? moment(searchValues?.start_date).format("DD-MM-YYYY")
                      : "-"
                  }  —  ${
                    searchValues?.end_date
                      ? moment(searchValues?.end_date).format("DD-MM-YYYY")
                      : "-"
                  }`,
                  style: "dateRange",
                  alignment: "center",
                  bold: true,
                },
              ],
            ],
          },
          layout: {
            fillColor: "#667eea",
            hLineWidth: () => 0,
            vLineWidth: () => 0,
          },
          margin: [0, 0, 0, 30],
        });
      }

      // Add main data table
      docContent.push({
        table: {
          headerRows: 1,
          widths: Array(filteredColumns.length).fill("auto"),
          body: [tableHeader, ...tableBody],
        },
        layout: {
          fillColor: function (rowIndex) {
            if (rowIndex === 0) return "#B3D9F2"; // Powder blue color
            return rowIndex % 2 === 0 ? "#f8f9fa" : "#ffffff";
          },
          hLineWidth: function (i, node) {
            return i === 0 || i === node.table.body.length ? 0 : 0.5;
          },
          vLineWidth: function () {
            return 0.5;
          },
          hLineColor: function (i) {
            return i === 0 ? "#B3D9F2" : "#e0e0e0";
          },
          vLineColor: function () {
            return "#e0e0e0";
          },
          paddingLeft: () => 8,
          paddingRight: () => 8,
          paddingTop: () => 8,
          paddingBottom: () => 8,
        },
        margin: [0, 0, 0, 30],
      });

      // Add charts
      if (barImgData) {
        docContent.push({
          image: barImgData,
          width: 500,
          alignment: "left",
          margin: [0, 20, 0, 30],
        });
      }

      if (pieImgData) {
        if (config?.pie_title) {
          docContent.push({
            text: config?.pie_title,
            style: "chartTitle",
            alignment: "left",
            margin: [0, 10, 0, 10],
          });
        }
        docContent.push({
          image: pieImgData,
          width: 400,
          alignment: "left",
          margin: [0, 0, 0, 30],
        });
      }

      if (pieImgData2) {
        docContent.push({
          image: pieImgData2,
          width: 400,
          alignment: "left",
          margin: [0, 0, 0, 30],
        });
      }

      // Add projects table if exists
      if (projects_data && projects_data.length > 0) {
        docContent.push({
          text: config?.project_title || "Projects",
          style: "sectionTitle",
          margin: [0, 20, 0, 10],
        });

        const projectHeader = projects_column?.map((column) => ({
          text: column?.title,
          style: "tableHeader",
          alignment: "center",
          bold: true,
        }));

        const projectBody = projects_data?.map((record) => {
          return projects_column?.map((column) => {
            let value = record?.[column?.dataIndex];

            if (column?.references) {
              if (typeof column?.references?.fieldName === "function") {
                const transformer = column?.references?.fieldName;
                value = transformer(record) || "N/A";
              } else {
                value =
                  record?.[column?.dataIndex]?.data?.attributes?.[
                    column?.references?.fieldName
                  ] || "N/A";
              }
            }

            if (value === null || value === undefined || value === "") {
              value = "-";
            }

            return {
              text: String(value),
              style: "tableCell",
              alignment: "center",
            };
          });
        });

        docContent.push({
          table: {
            headerRows: 1,
            widths: Array(projects_column.length).fill("auto"),
            body: [projectHeader, ...projectBody],
          },
          layout: {
            fillColor: function (rowIndex) {
              if (rowIndex === 0) return "#B3D9F2"; // Powder blue color
              return rowIndex % 2 === 0 ? "#f8f9fa" : "#ffffff";
            },
            hLineWidth: function (i, node) {
              return i === 0 || i === node.table.body.length ? 0 : 0.5;
            },
            vLineWidth: function () {
              return 0.5;
            },
            hLineColor: function (i) {
              return i === 0 ? "#B3D9F2" : "#e0e0e0";
            },
            vLineColor: function () {
              return "#e0e0e0";
            },
            paddingLeft: () => 8,
            paddingRight: () => 8,
            paddingTop: () => 8,
            paddingBottom: () => 8,
          },
        });
      }

      // Define document definition
      const docDefinition = {
        content: docContent,
        pageSize: "A4",
        pageOrientation: "landscape",
        pageMargins: [20, 40, 20, 40], // [left, top, right, bottom] - Reduced horizontal margins to 20px
        styles: {
          tableHeader: {
            fontSize: 9,
            color: "#1a5490", // Darker text color for better contrast on powder blue
            bold: true,
            fillColor: "#B3D9F2",
          },
          tableCell: {
            fontSize: 8,
            color: "#2c3e50",
          },
          dateRange: {
            fontSize: 14,
            color: "#ffffff",
            bold: true,
          },
          sectionTitle: {
            fontSize: 14,
            bold: true,
            color: "#2c3e50",
          },
          chartTitle: {
            fontSize: 12,
            bold: true,
            color: "#2c3e50",
          },
        },
        defaultStyle: {
          fontSize: 8,
        },
      };

      // Generate and download PDF
      pdfMake
        .createPdf(docDefinition)
        .download(`${report_name || config?.slugs?.plural}.pdf`);
    } catch (error) {
      console.error("PDF generation error:", error);
    }
  };

  const onSubmit = () => {
    setShowsModal(false);
    downloadPDF();
  };

  useEffect(() => {
    fetchLetterheads();
    setSelectedColumns(
      config?.columns
        ?.filter((column) => column?.selectable)
        ?.map((column) => column?.dataIndex)
    );
  }, []);

  return (
    <>
      <Helmet>
        <title>{config?.pageTitle}</title>
      </Helmet>

      {data && (
        <Breadcrumb style={styles.breadcrumbs}>
          {config?.breadcrumbs?.map((breadcrumb, index) => (
            <Breadcrumb.Item key={index}>
              <Link to={breadcrumb?.path}>{breadcrumb?.title}</Link>
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
      )}

      <PageHeader
        title={config?.pageTitle}
        extra={[
          <Space key="actions">
            {renderButtons()}

            <Tooltip placement="top" title="Download PDF">
              <Button
                icon={<ImFilePdf style={{ margin: "0 auto" }} />}
                onClick={() => setShowsModal(true)}
              />
            </Tooltip>

            <DownloadTableExcel
              filename={`${config?.slugs?.plural} report`}
              sheet="report"
              currentTableRef={excelRef.current}
            >
              <Tooltip placement="top" title="Download Excel">
                <Button icon={<DownloadOutlined />}></Button>
              </Tooltip>
            </DownloadTableExcel>

            <ColumnSelector
              value={selectedColumns}
              columns={config?.columns?.filter((column) => column?.selectable)}
              onSelect={selectColumn}
            />
          </Space>,
        ]}
        onBack={onBack}
        style={styles.pageHeader}
      ></PageHeader>

      {Toolbar}

      {data && selectedColumns?.length > 0 && (
        <Table
          scroll={{ x: "max-content" }}
          columns={config?.columns?.filter(
            (column) =>
              column?.title === "Actions" ||
              selectedColumns?.indexOf(column?.dataIndex) > -1
          )}
          rowKey={(record) => record.id}
          dataSource={data}
          pagination={pagination}
          loading={loading}
          onRow={(record) => ({ onClick: () => handleRowClick(record) })}
        />
      )}

      {selectedColumns?.length > 0 && (
        <div ref={tableRef} style={{ display: "none" }}>
          <Table
            scroll={{ x: "max-content" }}
            columns={config?.columns?.filter(
              (column) =>
                column?.title === "Actions" ||
                selectedColumns?.indexOf(column?.dataIndex) > -1
            )}
            rowKey={(record) => record.id}
            dataSource={data}
            pagination={{ pageSize: 1000 }}
          />
        </div>
      )}

      {selectedColumns?.length > 0 && (
        <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
          <table ref={excelRef} border="1" cellPadding="4" cellSpacing="0">
            <thead>
              <tr>
                {config?.columns
                  ?.filter(
                    (c) =>
                      c?.title === "Actions" ||
                      selectedColumns?.includes(c?.dataIndex)
                  )
                  ?.map((col) => (
                    <th key={col.dataIndex}>{col.title}</th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {(data || []).map((row, idx) => (
                <tr key={row.id || idx}>
                  {config?.columns
                    ?.filter(
                      (c) =>
                        c?.title === "Actions" ||
                        selectedColumns?.includes(c?.dataIndex)
                    )
                    ?.map((col) => {
                      let v = row?.[col.dataIndex];

                      if (col?.references) {
                        if (typeof col?.references?.fieldName === "function") {
                          v =
                            col.references.fieldName(
                              row?.[col.dataIndex]?.data?.attributes || row
                            ) || "N/A";
                        } else {
                          v =
                            row?.[col.dataIndex]?.data?.attributes?.[
                              col.references.fieldName
                            ] || "N/A";
                        }
                      }

                      if (
                        col.dataIndex === "bl_project_start" ||
                        col.dataIndex === "bl_project_finish"
                      ) {
                        v = v ? moment(v).format("DD-MM-YYYY") : "-";
                      }

                      if (v === null || v === undefined || v === "") v = "-";
                      v = String(v);

                      return <td key={col.dataIndex}>{v}</td>;
                    })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        title="Print PDF"
        open={showsModal}
        onOk={onSubmit}
        onCancel={() => setShowsModal(false)}
        destroyOnClose
      >
        <label style={{ ...styles.label, marginTop: 0 }}>Letterhead</label>
        <Select
          value={letterheadFileName}
          onChange={setLetterheadFileName}
          style={styles.select}
        >
          {letterheads?.map((letterhead, index) => (
            <Option key={index} value={letterhead?.file_name}>
              {letterhead?.name}
            </Option>
          ))}
        </Select>

        <label style={styles.label}>Preview</label>
        <img
          src={`${process.env.REACT_APP_BASE_API_URL}/uploads/${letterheadFileName}`}
          style={styles.previewedImage}
          alt="Preview"
          onError={(e) => (e.currentTarget.src = "")}
        />
      </Modal>
    </>
  );
};

const styles = {
  toolbar: { marginBottom: 24 },
  rightToolbar: { textAlign: "right" },
  pageHeader: { padding: 0, paddingBottom: 24 },
  label: { display: "block", marginBottom: 3, marginTop: 6 },
  previewedImage: { width: "100%" },
  select: { width: "100%" },
};

export default ReportDataTable;
