import React, { useState, useEffect, useMemo, useRef } from "react";
import { ReportDataTable } from "../../../components";
import { useNavigate } from "react-router-dom";
import { Space, Button, Row, Col, Input, Tooltip, DatePicker, Select, Table } from "antd";
import qs from "qs";
import config from "./config";
import { axios } from "../../../../../App";
import _ from "lodash";
import { ReloadOutlined, DownloadOutlined, FilePdfOutlined } from "@ant-design/icons";
import moment from "moment";
import { useSelector } from "react-redux";
import { MAX_PAGINATION_LIMIT, STRAPI_URL } from "../../../../../constants";
import { Column, Pie } from "@ant-design/plots";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss[Z]";

// Helper: extract image URLs from a Strapi item (covers arrays like drawing_rfi and single image fields)
const getImageUrlsFromItem = (itemAttributes = {}, preferThumbnail = "small") => {
  if (!itemAttributes) return [];

  const build = (urlPath) => {
    if (!urlPath) return null;
    if (urlPath.startsWith("http")) return urlPath;
    const base = (STRAPI_URL || "").replace(/\/$/, "");
    const path = urlPath.startsWith("/") ? urlPath : `/${urlPath}`;
    return `${base}${path}`;
  };

  const urls = [];

  // drawing_rfi -> array of images
  const drawing = itemAttributes?.drawing_rfi?.data;
  if (Array.isArray(drawing) && drawing.length > 0) {
    drawing.forEach((img) => {
      const attrs = img?.attributes || {};
      if (attrs?.formats && attrs?.formats[preferThumbnail]?.url) {
        urls.push(build(attrs.formats[preferThumbnail].url));
      } else if (attrs?.formats && attrs.formats.small?.url) {
        urls.push(build(attrs.formats.small.url));
      } else if (attrs?.url) {
        urls.push(build(attrs.url));
      }
    });
  }

  // single image field example: item?.image?.data?.attributes?.url
  if (itemAttributes?.image?.data?.attributes) {
    const a = itemAttributes.image.data.attributes;
    if (a?.formats && a.formats[preferThumbnail]?.url) {
      urls.push(build(a.formats[preferThumbnail].url));
    } else if (a?.url) {
      urls.push(build(a.url));
    }
  }

  // dedupe & filter
  return Array.from(new Set(urls.filter(Boolean)));
};

const Page = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageSize: 10 });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({});
  const [searched, setSearched] = useState(false);
  const { user } = useSelector((state) => state?.auth);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");

  const exportRef = useRef(null); // container containing charts + table for PDF export

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`projects`);
      if (response?.data) {
        const options = [{ value: "", label: "All Projects" }];
        response?.data?.data?.forEach((record) => {
          options.push({ value: record?.id, label: record?.attributes?.name });
        });
        setProjects(options);
      }
    } catch (error) {
      console.error("fetchProjects error:", error);
    }
  };

  const processAnswersData = (list) => {
    let answeredCount = 0;
    let nonAnsweredCount = 0;
    (list || []).forEach((item) => {
      if (item?.once_answered) answeredCount += 1;
      else nonAnsweredCount += 1;
    });
    return [
      { type: "Answered", value: answeredCount },
      { type: "Non-Answered", value: nonAnsweredCount },
    ];
  };

  const processRepliedData = (list) => {
    if (!Array.isArray(list)) return [];
    return list
      .filter((item) => item?.replied_date)
      .map((item, idx) => {
        const createdDate = item?.createdAt ? new Date(item.createdAt) : null;
        const repliedDate = item?.replied_date ? new Date(item.replied_date) : null;
        let timeTaken = 0;
        if (createdDate && repliedDate && !isNaN(createdDate) && !isNaN(repliedDate)) {
          timeTaken = Math.round((repliedDate - createdDate) / (1000 * 60 * 60 * 24));
        }
        const rfiLabel = item?.rfi_number ? `RFI ${item.rfi_number}` : `RFI ${idx + 1}`;
        return { name: rfiLabel, timeTaken };
      });
  };

  const fetchData = async (params = null) => {
    try {
      setLoading(true);

      const queryObject = { populate: "*", sort: ["rfi_number:asc"] };
      if (!_.isEmpty(params)) queryObject.filters = params;

      const response = await axios.get(`${config?.slugs?.plural}?${qs.stringify(queryObject)}`);

      if (response?.data) {
        const items = response?.data?.data?.map((item) => {
          const attrs = item?.attributes || {};
          const images = getImageUrlsFromItem(attrs, "small");
          const employee = attrs?.assigned_to?.data?.attributes
            ? `${attrs.assigned_to.data.attributes.first_name || ""} ${attrs.assigned_to.data.attributes.last_name || ""}`.trim()
            : "";
          const reply_person = attrs?.verified_by?.data?.attributes
            ? `${attrs.verified_by.data.attributes.first_name || ""} ${attrs.verified_by.data.attributes.last_name || ""}`.trim()
            : "";

          const taskDescription =
            attrs?.task_description?.data?.attributes?.name ||
            attrs?.work_desc ||
            "";

          return {
            id: item?.id,
            ...attrs,
            images,
            employee,
            reply_person,
            rfi_number: attrs?.rfi_number || attrs?.id || null,
            task_description: taskDescription,
          };
        });

        setData(items);
        setTotal(response?.data?.meta?.pagination?.total || 0);
        setPagination({ ...response?.data?.meta?.pagination, pageSize: 10 });
      }
    } catch (error) {
      console.error("fetchData error:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => onSearch();

  const downloadReport = () => {
    try {
      const dataForReport = {
        code: config?.code,
        params: {
          start_date: searchValues?.start_date
            ? searchValues?.start_date?.format("YYYY-MM-DD")
            : moment().subtract(1000, "years").format("YYYY-MM-DD"),
          end_date: searchValues?.end_date
            ? searchValues?.end_date?.format("YYYY-MM-DD")
            : moment().add(1000, "years").format("YYYY-MM-DD"),
        },
      };

      const link = document.createElement("a");
      link.href = `${process.env.REACT_APP_BASE_API_URL}/reporter?${qs.stringify(dataForReport)}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("downloadReport error:", error);
    }
  };

  const getColumnFilterProps = ({ dataIndex, references = {} }) => {
    if (typeof references?.fieldName === "function") {
      const transformer = references?.fieldName;
      return { render: (data) => transformer(data?.data?.attributes) || "N/A" };
    } else {
      return { render: (data) => data?.data?.attributes?.[references?.fieldName] || "N/A" };
    }
  };

  const getColumnProps = (column) => {
    if (column?.references) return getColumnFilterProps(column);
    return column;
  };

  const onSearch = () => {
    setSearched(true);

    const keyword = searchValues?.keyword?.toLowerCase();
    const orFilters = [];
    if (keyword) {
      orFilters.push(
        { subject: { $containsi: keyword } },
        { question: { $containsi: keyword } },
        { assigned_to: { first_name: { $containsi: keyword } } },
        { answer: { $containsi: keyword } },
        { suggestion: { $containsi: keyword } }
      );
    }

    const andFilters = [];

    if (searchValues?.start_date && searchValues?.end_date) {
      andFilters.push({
        createdAt: {
          $gte: moment(searchValues?.start_date).format(DATE_TIME_FORMAT),
          $lte: moment(searchValues?.end_date).format(DATE_TIME_FORMAT),
        },
      });
    } else {
      if (searchValues?.start_date) andFilters.push({ createdAt: { $gte: moment(searchValues?.start_date).format(DATE_TIME_FORMAT) } });
      if (searchValues?.end_date) andFilters.push({ createdAt: { $lte: moment(searchValues?.end_date).format(DATE_TIME_FORMAT) } });
    }

    if (selectedProject !== "" && selectedProject !== null) andFilters.push({ project: selectedProject });

    const finalFilters = {};
    if (orFilters.length > 0) finalFilters["$or"] = orFilters;
    if (andFilters.length > 0) finalFilters["$and"] = andFilters;

    if (_.isEmpty(finalFilters)) fetchData();
    else fetchData(finalFilters);
  };

  const onReset = () => {
    setSearchValues({});
    setSelectedProject("");
    fetchData();
    setSearched(false);
  };

  const getResultsMessage = () => {
    if (!_.isEmpty(searchValues) || selectedProject) {
      return total > 0 ? (
        <span>
          <strong>{total}</strong> matched results
        </span>
      ) : (
        <span>No matched results</span>
      );
    }
    return (
      <span>
        <strong>{total}</strong> total records
      </span>
    );
  };

  const renderHeaderButtons = () => {
    const buttons = [
      <Tooltip placement="top" title="Refresh" key="refresh">
        <Button icon={<ReloadOutlined />} onClick={refreshData} loading={loading} />
      </Tooltip>,
    ];
    
  };

  // memoized chart data
  const pieChartData = useMemo(() => processAnswersData(data), [data]);
  const barChartData = useMemo(() => processRepliedData(data), [data]);

  const RfiPieChart = () => {
    if (!pieChartData || pieChartData.length === 0) return <div>No data for pie chart</div>;
    const pieConfig = {
      appendPadding: 10,
      data: pieChartData,
      angleField: "value",
      colorField: "type",
      radius: 0.9,
      label: {
        type: "spider",
        labelHeight: 28,
        formatter: (datum) => `${datum.type}\n${(datum.percent * 100).toFixed(1)}%`,
      },
      interactions: [{ type: "element-active" }],
      color: ["#CF6C58", "#2E943E", "#2E4494", "#4BC0C0"],
    };
    return <Pie {...pieConfig} />;
  };

  // Table that shows images with corresponding RFI number
  const imagesTableColumns = [
    {
      title: "RFI Number",
      dataIndex: "rfi_number",
      key: "rfi_number",
      width: 120,
      render: (text) => text || "-",
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (img) => (
        <div style={{ width: 120, height: 90, overflow: "hidden", borderRadius: 6, border: "1px solid #eee" }}>
          <img src={img} alt="rfi-img" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ),
    },
    {
      title: "Description",
      dataIndex: "work_desc",
      key: "work_desc",
      render: (t) => t || "-",
    },
  ];

  // flatten data into rows for the images table: one row per image
  const imagesTableData = data.flatMap((item) => {
    const rfi = item?.rfi_number || item?.id || "-";
    const desc = item?.work_desc || "";
    const imgs = Array.isArray(item?.images) ? item.images : [];
    if (imgs.length === 0) return [];
    return imgs.map((src, idx) => ({ key: `${item.id}-${idx}`, rfi_number: rfi, image: src, work_desc: desc }));
  });

  const RfiImagesTable = () => {
    if (imagesTableData.length === 0) return <div>No images to show</div>;
    return <Table columns={imagesTableColumns} dataSource={imagesTableData} pagination={{ pageSize: 6 }} />;
  };

  const RfiBarChart = () => {
    if (!barChartData || barChartData.length === 0) return <div>No data for bar chart</div>;
    const barConfig = {
      data: barChartData,
      xField: "name",
      yField: "timeTaken",
      seriesField: "name",
      legend: false,
      meta: { timeTaken: { alias: "Days Taken" }, name: { alias: "RFI" } },
      columnWidthRatio: 0.8,
      label: { position: "middle", style: { fill: "#FFFFFF", opacity: 0.9 } },
      color: ["#CF6C58", "#2E943E", "#2E4494", "#4BC0C0"],
    };
    return <Column {...barConfig} />;
  };

  // PDF export logic: capture exportRef element (charts + table) into multi-page PDF
  const exportToPdf = async () => {
    try {
      if (!exportRef.current) return;
      const element = exportRef.current;
      // increase scale for better resolution
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, allowTaint: true });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // calculate dimensions
      const imgProps = { width: canvas.width, height: canvas.height };
      const ratio = imgProps.width / pdfWidth; // px per mm
      const imgHeightInPdf = imgProps.height / ratio;

      if (imgHeightInPdf <= pdfHeight) {
        // single page
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, imgHeightInPdf);
      } else {
        // multiple pages: slice the canvas
        const pageHeightPx = Math.floor(pdfHeight * ratio);
        let remainingHeight = imgProps.height;
        let startY = 0;
        while (remainingHeight > 0) {
          const sliceCanvas = document.createElement("canvas");
          sliceCanvas.width = imgProps.width;
          sliceCanvas.height = Math.min(pageHeightPx, remainingHeight);
          const ctx = sliceCanvas.getContext("2d");
          ctx.drawImage(canvas, 0, startY, imgProps.width, sliceCanvas.height, 0, 0, imgProps.width, sliceCanvas.height);
          const sliceData = sliceCanvas.toDataURL("image/png");
          const sliceHeightInPdf = sliceCanvas.height / ratio;
          if (startY > 0) pdf.addPage();
          pdf.addImage(sliceData, "PNG", 0, 0, pdfWidth, sliceHeightInPdf);

          remainingHeight -= sliceCanvas.height;
          startY += sliceCanvas.height;
        }
      }

      pdf.save(`RFI-report-${moment().format("YYYYMMDD_HHmmss")}.pdf`);
    } catch (err) {
      console.error("exportToPdf error", err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ReportDataTable
        data={data}
        config={{
          ...config,
          project_title: "",
          pie_title: "",
          columns: config?.columns?.map((column) => ({ ...column, ...getColumnProps(column) })),
        }}
        report_name={"RFI-report"}
        loading={loading}
        pagination={pagination}
        actions={{ onAdd: () => navigate(`/quick-projects/${config?.slugs?.plural}/add`), onRefresh: refreshData }}
        // pass the images table into ReportDataTable so it can render the hidden table for PDF export
        projects_data={imagesTableData}
        projects_column={imagesTableColumns}
        use_handlePrint={true} // instruct ReportDataTable to use the handlePrint path (captures charts + componentRef2)
        Toolbar={
          <div className="toolbar">
            <Row gutter={16}>
              <Col span={10}>
                <Input
                  value={searchValues?.keyword || ""}
                  placeholder="Search for keyword..."
                  onChange={(e) => setSearchValues((prev) => ({ ...prev, keyword: e.target.value }))}
                />
              </Col>

              <Col span={7}>
                <DatePicker
                  onChange={(value) => setSearchValues((prev) => ({ ...prev, start_date: value }))}
                  value={searchValues?.start_date}
                  placeholder="Select start date"
                  style={styles.datePicker}
                />
              </Col>

              <Col span={7}>
                <DatePicker
                  onChange={(value) => setSearchValues((prev) => ({ ...prev, end_date: value }))}
                  value={searchValues?.end_date}
                  placeholder="Select end date"
                  style={styles.datePicker}
                />
              </Col>

              <Col span={7}>
                <Select value={selectedProject} onChange={setSelectedProject} options={projects} style={{ width: "100%", marginTop: 20 }} placeholder="Select Project" />
              </Col>
            </Row>

            <div className="toolbar-buttons">
              <p className="toolbar-results">{getResultsMessage()}</p>

              <Space>
                <Button onClick={onReset}>Reset</Button>
                <Button type="primary" onClick={onSearch}>
                  Search
                </Button>
              </Space>
            </div>
          </div>
        }
        buttons={renderHeaderButtons()}
        onBack={() => navigate(`/quick-projects/reports`)}
      />

      {/* Export container: charts + table are wrapped here so html2canvas captures them */}
      <div ref={exportRef} id="exportArea" style={{ padding: 12 }}>
        <div id="pieChart">
          <div style={{ margin: "2rem 0", fontSize: "18px" }}>
            <p>Performance Review</p>
            <div style={{ border: "1px solid #E9E9E9", width: "100%", borderRadius: "8px", margin: "12px 0", padding: "10px" }}>
              <RfiPieChart />
            </div>
          </div>
        </div>

        <div id="barGraph">
          <div style={{ margin: "2rem 0", fontSize: "18px" }}>
            <p>Time Taken to Reply to RFIs</p>
            <div style={{ border: "1px solid #E9E9E9", width: "100%", borderRadius: "8px", margin: "12px 0", padding: "10px" }}>
              <RfiBarChart />
            </div>
          </div>
        </div>

        <div id="rfiImagesTable">
          <div style={{ margin: "2rem 0", fontSize: "18px" }}>
            <p>RFI Images</p>
            <div style={{ border: "1px solid #E9E9E9", width: "100%", borderRadius: "8px", margin: "12px 0", padding: "10px" }}>
              <RfiImagesTable />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const styles = { datePicker: { width: "100%" } };

export default Page;
