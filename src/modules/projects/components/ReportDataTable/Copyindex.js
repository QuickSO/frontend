import React, { useEffect, useRef, useState } from "react";
import { ReloadOutlined, PlusOutlined, DownloadOutlined } from "@ant-design/icons";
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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { axios } from "../../../../App";
import html2canvas from "html2canvas";
import html2pdf from "html2pdf.js";
import { DownloadTableExcel } from "react-export-table-to-excel";
import { STRAPI_URL } from "../../../../constants";
import moment from "moment";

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

  // Hidden containers for print/PDF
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
            record?.attributes?.image_file?.data?.attributes?.url?.split("/")[2] || "";
          if (index === 0) setLetterheadFileName(fileName);
          return { id: record?.id, name: record?.attributes?.name, file_name: fileName };
        });
        setLetterheads(results);
      }
    } catch (error) {}
  };

  // ---------- jsPDF + autoTable flow ----------
  const downloadPDF = async () => {
    const doc = new jsPDF();

    // Capture charts
    let barImgData = null;
    let pieImgData = null;
    let pieImgData2 = null;
    const barGraph = document.getElementById("barGraph");
    const pieChart = document.getElementById("pieChart");
    const pieChart2 = document.getElementById("pieChart2");

    if (barGraph) {
      const canvas = await html2canvas(barGraph, { useCORS: true });
      barImgData = canvas.toDataURL("image/png");
    }
    if (pieChart) {
      const canvas = await html2canvas(pieChart, { useCORS: true });
      pieImgData = canvas.toDataURL("image/png");
    }
    if (pieChart2) {
      const canvas = await html2canvas(pieChart2, { useCORS: true });
      pieImgData2 = canvas.toDataURL("image/png");
    }

    // Header image (guard 404s)
    let headerB64 = null;
    try {
      const headerResp = await axios.get(`/utils/image-to-base64?file_name=${letterheadFileName}`);
      if (headerResp?.data?.success) headerB64 = headerResp?.data?.data;
    } catch (e) {
      headerB64 = null;
    }

    let finalY = 60; // after header

    // Filter out "Actions" column
    const filteredColumns = config?.columns?.filter((column) => column?.title !== "Actions");

    autoTable(doc, {
      head: [filteredColumns?.map((column) => column?.title)],
      body: data?.map((record) => {
        let results = [];
        filteredColumns?.forEach((column) => {
          let value = record?.[column?.dataIndex];
          if (column?.references) {
            if (typeof column?.references?.fieldName === "function") {
              const transformer = column?.references?.fieldName;
              value = transformer(record) || "N/A";
            } else {
              value =
                record?.[column?.dataIndex]?.data?.attributes?.[column?.references?.fieldName] ||
                "N/A";
            }
          }
          results.push(value);
        });
        return results;
      }),
      didDrawPage: function (data) {
        if (headerB64) {
          doc.addImage(headerB64, "JPEG", 0, 0, doc.internal.pageSize.width, 30);
        }
        finalY = data.cursor.y + 20;
      },
      margin: { top: 40, left: 10, right: 10 },
      headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontSize: 8, halign: "left" },
      bodyStyles: { textColor: [0, 0, 0], fontSize: 8, minCellHeight: 12, halign: "left" },
      alternateRowStyles: { fillColor: [255, 255, 255] },
      styles: { fontSize: 8, fillColor: [255, 255, 255] },
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const availableWidth = pageWidth - margin * 2;
    finalY = Math.max(finalY, 60);

    const drawImageWithoutBorder = (doc, imgData, x, y, maxWidth) => {
      const imgProps = doc.getImageProperties(imgData);
      const aspectRatio = imgProps.width / imgProps.height;
      const finalWidth = maxWidth;
      const finalHeight = finalWidth / aspectRatio;
      doc.addImage(imgData, "PNG", x, y, finalWidth, finalHeight);
      return finalHeight;
    };

    const addImageWithAutoPageBreak = (imgData, maxWidth, title) => {
      const imgProps = doc.getImageProperties(imgData);
      const aspectRatio = imgProps.width / imgProps.height;
      const imgHeight = maxWidth / aspectRatio;

      if (finalY + imgHeight > pageHeight - 20) {
        doc.addPage();
        finalY = 20;
      }

      if (title) {
        doc.setFontSize(12);
        doc.text(title, margin, finalY);
        finalY += 20;
      }

      finalY += drawImageWithoutBorder(doc, imgData, margin, finalY, maxWidth);
    };

    if (barImgData) addImageWithAutoPageBreak(barImgData, availableWidth, "");
    finalY += 40;
    if (pieImgData) addImageWithAutoPageBreak(pieImgData, availableWidth, config?.pie_title);
    if (pieImgData2) addImageWithAutoPageBreak(pieImgData2, availableWidth, config?.pie_title);

    if (projects_data && projects_data.length > 0) {
      finalY += 20;
      doc.setFontSize(12);
      doc.text(config?.project_title, margin, finalY);
      finalY += 10;

      autoTable(doc, {
        head: [projects_column?.map((column) => column?.title)],
        body: projects_data?.map((record) => {
          let results = [];
          projects_column?.forEach((column) => {
            let value = record?.[column?.dataIndex];
            if (column?.references) {
              if (typeof column?.references?.fieldName === "function") {
                const transformer = column?.references?.fieldName;
                value = transformer(record) || "N/A";
              } else {
                value =
                  record?.[column?.dataIndex]?.data?.attributes?.[column?.references?.fieldName] ||
                  "N/A";
              }
            }
            results.push(value);
          });
          return results;
        }),
        startY: finalY,
        margin: { top: 10 },
        headStyles: { fillColor: [199, 199, 199], textColor: [0, 0, 0], fontSize: 8, halign: "left" },
        bodyStyles: { textColor: [0, 0, 0], fontSize: 8, minCellHeight: 12, halign: "left" },
        alternateRowStyles: { fillColor: [255, 255, 255] },
        styles: { fontSize: 8, fillColor: [255, 255, 255] },
      });
    }

    doc.save(`${report_name || config?.slugs?.plural}.pdf`);
  };
  // --------------------------------------------------------------------

  // ---------- html2pdf DOM flow ----------
  async function handlePrint() {
    const printNode = componentRef?.current?.cloneNode(true);
    if (!printNode) return;

    printNode.style.position = "absolute";
    printNode.style.left = "-9999px";
    printNode.style.top = "0";
    printNode.style.width = "794px";
    printNode.style.padding = "12px";

    const styleEl = document.createElement("style");
    styleEl.textContent = `
      table { table-layout: fixed !important; width: 100% !important; }
      th, td { white-space: normal !important; word-break: break-word !important; }
      .ant-table, .ant-table table { font-size: 11px !important; }
      img { max-width: 100%; height: auto; }
      /* kill any sticky / fixed cells that can leak into viewport */
      .ant-table-sticky-holder,
      .ant-table-sticky-scroll { display:none !important; }
      .ant-table-thead > tr > th,
      .ant-table-tbody > tr > td,
      .ant-table-cell-fix-left,
      .ant-table-cell-fix-right {
        position: static !important; left:auto !important; right:auto !important;
      }
    `;
    printNode.prepend(styleEl);

    Array.from(printNode.querySelectorAll("img")).forEach((img) => {
      img.crossOrigin = "anonymous";
      img.addEventListener("error", () => img.remove());
    });

    const barGraph = document.getElementById("barGraph");
    const pieChart = document.getElementById("pieChart");
    const pieChart2 = document.getElementById("pieChart2");

    const chartsWrap = document.createElement("div");
    chartsWrap.style.padding = "24px 0";
    chartsWrap.style.pageBreakInside = "avoid";
    chartsWrap.style.pageBreakBefore = "always";
    chartsWrap.style.textAlign = "center";

    const addImg = (src) => {
      const img = document.createElement("img");
      img.src = src;
      img.style.pageBreakInside = "avoid";
      chartsWrap.appendChild(img);
    };

    try {
      if (barGraph) {
        const c = await html2canvas(barGraph, { useCORS: true });
        addImg(c.toDataURL("image/jpeg", 1.0));
      }
      if (pieChart) {
        const c = await html2canvas(pieChart, { useCORS: true });
        addImg(c.toDataURL("image/jpeg", 1.0));
      }
      if (pieChart2) {
        const c = await html2canvas(pieChart2, { useCORS: true });
        addImg(c.toDataURL("image/jpeg", 1.0));
      }
    } catch (err) {
      console.error("Chart capture error:", err);
    }

    printNode.appendChild(chartsWrap);

    document.body.appendChild(printNode);

    const opt = {
      margin: [0.03, 0.3, 0.3, 0.3],
      filename: `${config?.slugs?.plural}.pdf`,
      image: { type: "jpeg", quality: 0.85 },
      pagebreak: { avoid: "img, tr", mode: ["css", "legacy"] },
      html2canvas: { scale: 2, useCORS: true, windowWidth: 794 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      compressImage: false,
    };

    setTimeout(() => {
      console.log("printNode innerHTML length:", printNode.innerHTML.length);
      html2pdf().set(opt).from(printNode).save().then(() => printNode.remove());
    }, 150);
  }
  // ------------------------------------------------------------------------

  const onSubmit = () => {
    setShowsModal(false);
    downloadPDF(); // always use jsPDF path
  };

  useEffect(() => {
    fetchLetterheads();
    setSelectedColumns(
      config?.columns?.filter((column) => column?.selectable)?.map((column) => column?.dataIndex)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
              <Button icon={<ImFilePdf style={{ margin: "0 auto" }} />} onClick={() => setShowsModal(true)} />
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
            (column) => column?.title === "Actions" || selectedColumns?.indexOf(column?.dataIndex) > -1
          )}
          rowKey={(record) => record.id}
          dataSource={data}
          pagination={pagination}
          loading={loading}
          onRow={(record) => ({ onClick: () => handleRowClick(record) })}
        />
      )}

      {/* Render the hidden print table ONLY when needed (prevents sticky leaks) */}
      {use_handlePrint && showsModal && data?.length > 0 && (
        <div
          ref={componentRef}
          style={{ position: "absolute", left: "-9999px", top: 0, width: "210mm", padding: "10mm" }}
        >
          <style>
            {`
              @page { size: A4; margin: 10mm; }
              * { box-sizing: border-box; }
              table { 
                table-layout: auto !important; 
                width: 100% !important; 
                border-collapse: collapse !important;
                font-size: 8px !important;
                margin-bottom: 20px !important;
              }
              th, td { 
                white-space: normal !important; 
                word-wrap: break-word !important;
                padding: 2px 4px !important;
                border: 1px solid #d9d9d9 !important;
                font-size: 8px !important;
                line-height: 1.2 !important;
                vertical-align: top !important;
              }
              th { font-weight: bold !important; background: #fafafa !important; }
              .ant-table, .ant-table table { font-size: 8px !important; }
              .ant-table-sticky-holder, .ant-table-sticky-scroll { display:none !important; }
              .ant-table-thead > tr > th,
              .ant-table-tbody > tr > td,
              .ant-table-cell-fix-left,
              .ant-table-cell-fix-right {
                position: static !important; 
                left: auto !important; 
                right: auto !important;
                padding: 2px 4px !important;
                white-space: normal !important;
                word-wrap: break-word !important;
              }
              .ant-table-thead > tr > th {
                font-size: 8px !important;
                font-weight: bold !important;
              }
              .ant-table-tbody > tr > td {
                font-size: 8px !important;
              }
              canvas, svg, .recharts-wrapper { 
                max-width: 100% !important; 
                height: auto !important; 
              }
            `}
          </style>

          {/\.(png|jpe?g)$/i.test(letterheadFileName) && (
            <img
              src={`${STRAPI_URL}/uploads/${letterheadFileName}`}
              alt="Letterhead"
              crossOrigin="anonymous"
              onError={(e) => e.currentTarget.remove()}
              style={{ width: "100%", height: "150px", zIndex: -1, marginBottom: "40px", objectFit: "cover" }}
            />
          )}

          {searchValues && (searchValues?.start_date || searchValues?.end_date) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                margin: "0 0 50px",
              }}
            >
              <p style={{ fontSize: "20px" }}>
                {searchValues?.start_date ? moment(searchValues?.start_date).format("DD-MM-YYYY") : "-"}
                &nbsp; - &nbsp;
                {searchValues?.end_date ? moment(searchValues?.end_date).format("DD-MM-YYYY") : "-"}
              </p>
            </div>
          )}

          {/* Check if this is New forms report for split table logic */}
          {config?.pageTitle?.toLowerCase().includes('new forms') ? (
            <>
              {(() => {
                const filteredColumns = config?.columns?.filter(
                  (column) => column?.title === "Actions" || selectedColumns?.indexOf(column?.dataIndex) > -1
                );
                const midPoint = Math.ceil(filteredColumns.length / 2);
                const firstHalfColumns = filteredColumns.slice(0, midPoint);
                const secondHalfColumns = filteredColumns.slice(midPoint);
                
                // Ensure task_code and contract_short_name are in both tables
                const taskCodeCol = filteredColumns.find(col => col.dataIndex === 'task_code');
                const contractCol = filteredColumns.find(col => col.dataIndex === 'contract_short_name');
                
                const firstTableCols = [taskCodeCol, contractCol, ...firstHalfColumns.filter(col => 
                  col.dataIndex !== 'task_code' && col.dataIndex !== 'contract_short_name'
                )].filter(Boolean);
                
                const secondTableCols = [taskCodeCol, contractCol, ...secondHalfColumns.filter(col => 
                  col.dataIndex !== 'task_code' && col.dataIndex !== 'contract_short_name'
                )].filter(Boolean);
                
                return (
                  <>
                    <Table
                      scroll={{ x: "max-content" }}
                      columns={firstTableCols}
                      rowKey={(record) => record.id}
                      dataSource={data}
                      pagination={false}
                      loading={loading}
                    />
                    <div style={{ pageBreakBefore: 'always', marginTop: '20px' }}>
                      <Table
                        scroll={{ x: "max-content" }}
                        columns={secondTableCols}
                        rowKey={(record) => record.id}
                        dataSource={data}
                        pagination={false}
                        loading={loading}
                      />
                    </div>
                  </>
                );
              })()
              }
            </>
          ) : (
            <Table
              scroll={{ x: "max-content" }}
              columns={config?.columns?.filter(
                (column) =>
                  column?.title === "Actions" || selectedColumns?.indexOf(column?.dataIndex) > -1
              )}
              rowKey={(record) => record.id}
              dataSource={data}
              pagination={false}
              loading={loading}
              onRow={(record) => ({ onClick: () => handleRowClick(record) })}
            />
          )}
        </div>
      )}

      {/* Gate the projects print table too */}
      {use_handlePrint && showsModal && projects_data?.length > 0 && (
        <div ref={componentRef2} style={{ position: "absolute", left: "-9999px", top: 0 }}>
          <Table dataSource={projects_data} columns={projects_column} pagination={10} />
        </div>
      )}

      {/* (Legacy) Hidden AntD table – safe to keep, not referenced by Excel */}
      {selectedColumns?.length > 0 && (
        <div ref={tableRef} style={{ display: "none" }}>
          <Table
            scroll={{ x: "max-content" }}
            columns={config?.columns?.filter(
              (column) =>
                column?.title === "Actions" || selectedColumns?.indexOf(column?.dataIndex) > -1
            )}
            rowKey={(record) => record.id}
            dataSource={data}
            pagination={{ pageSize: 1000 }}
          />
        </div>
      )}

      {/* ========= PURE HTML TABLE FOR EXCEL EXPORT ========= */}
      {selectedColumns?.length > 0 && (
        <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
          <table ref={excelRef} border="1" cellPadding="4" cellSpacing="0">
            <thead>
              <tr>
                {config?.columns
                  ?.filter((c) => c?.title === "Actions" || selectedColumns?.includes(c?.dataIndex))
                  ?.map((col) => (
                    <th key={col.dataIndex}>{col.title}</th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {(data || []).map((row, idx) => (
                <tr key={row.id || idx}>
                  {config?.columns
                    ?.filter((c) => c?.title === "Actions" || selectedColumns?.includes(c?.dataIndex))
                    ?.map((col) => {
                      let v = row?.[col.dataIndex];

                      // relation support
                      if (col?.references) {
                        if (typeof col?.references?.fieldName === "function") {
                          v =
                            col.references.fieldName(
                              row?.[col.dataIndex]?.data?.attributes || row
                            ) || "N/A";
                        } else {
                          v =
                            row?.[col.dataIndex]?.data?.attributes?.[col.references.fieldName] ||
                            "N/A";
                        }
                      }

                      // date formatting
                      if (col.dataIndex === "bl_project_start" || col.dataIndex === "bl_project_finish") {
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
      {/* ===================================================== */}

      <Modal
        title="Print PDF"
        open={showsModal}
        onOk={onSubmit}
        onCancel={() => setShowsModal(false)}
        destroyOnClose
      >
        <label style={{ ...styles.label, marginTop: 0 }}>Letterhead</label>
        <Select value={letterheadFileName} onChange={setLetterheadFileName} style={styles.select}>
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
