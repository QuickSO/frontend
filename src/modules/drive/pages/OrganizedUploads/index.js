import React, { useEffect, useState } from "react";
import { Breadcrumb, PageHeader, Card, Table, Input, Button, Tag, Space, Typography, Row, Col, Divider, Modal } from "antd";
import { FolderOutlined, FileOutlined, DownloadOutlined, EyeOutlined } from "@ant-design/icons";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import qs from "qs";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import { axios } from "../../../../App";
import { STRAPI_URL } from "../../../../constants";

const { Text, Title } = Typography;

const sizeLabel = (bytes) => {
  if (!Number.isFinite(bytes)) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
};

const getOriginFromRelated = (related) => {
  if (!related || !related.length) return "Unorganized";
  
  const rel = related[0];
  const type = (rel?.__type || rel?.__contentType || rel?.contentType || "").toLowerCase();
  
  if (type.includes("rfi")) return "RFIs";
  if (type.includes("task")) return "Tasks";
  if (type.includes("daily")) return "Daily Reports";
  if (type.includes("report")) return "Reports";
  return "Others";
};

const getProjectInfo = (related) => {
  if (!related || !related.length) return { name: "Unknown", id: "N/A" };
  
  const rel = related[0];
  const attrs = rel?.attributes || rel;
  
  return {
    name: attrs?.project?.data?.attributes?.name || 
          attrs?.project_name || 
          attrs?.title || 
          attrs?.name || 
          "Unknown Project",
    id: attrs?.project?.data?.id || 
        attrs?.project_id || 
        attrs?.rfi_number || 
        attrs?.id || 
        "N/A"
  };
};

const resolveRecordLink = (related) => {
  if (!related || !related.length) return null;
  
  const rel = related[0];
  const type = (rel?.__type || rel?.__contentType || rel?.contentType || "").toLowerCase();
  const id = rel?.id || rel?.attributes?.id;
  
  if (type.includes("rfi")) return `/quick-projects/rfis/edit/${id}`;
  if (type.includes("task") && type.includes("document")) return `/quick-projects/task-documents/edit/${id}`;
  return null;
};

const AllUploads = () => {
  const navigate = useNavigate();
  const [allFiles, setAllFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [search, setSearch] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      // Try new organized uploads API first
      let res;
      try {
        res = await axios.get('/organized-uploads');
        const organizedData = res?.data?.data || {};
        
        // Convert organized data to flat array for compatibility
        const files = [];
        Object.entries(organizedData).forEach(([origin, originFiles]) => {
          originFiles.forEach(file => {
            files.push({
              key: file.id,
              id: file.id,
              name: file.name || "-",
              ext: file.ext || "",
              size: file.size || 0,
              updatedAt: file.updatedAt,
              url: file.url,
              related: file.related || [],
              origin: file.origin,
              projectInfo: file.projectInfo
            });
          });
        });
        setAllFiles(files);
      } catch (apiErr) {
        // Fallback to existing upload API
        const query = qs.stringify({
          populate: "*",
          sort: ["updatedAt:desc"],
          pagination: { page: 1, pageSize: 1000 }
        }, { encodeValuesOnly: true });

        res = await axios.get(`/upload/files?${query}`);
        const payload = Array.isArray(res?.data?.data) ? res.data : { data: res?.data || [] };

        const files = (payload.data || []).map((f) => {
          const attrs = f?.attributes || f || {};
          let rel = f?.related || attrs?.related || [];
          if (rel?.data) rel = rel.data;

          return {
            key: f?.id || attrs?.id,
            id: f?.id || attrs?.id,
            name: attrs?.name || "-",
            ext: attrs?.ext || "",
            size: attrs?.size || 0,
            updatedAt: attrs?.updatedAt,
            url: attrs?.url,
            related: Array.isArray(rel) ? rel : [],
            origin: getOriginFromRelated(Array.isArray(rel) ? rel : []),
            projectInfo: getProjectInfo(Array.isArray(rel) ? rel : [])
          };
        });
        setAllFiles(files);
      }
    } catch (err) {
      console.error("Failed to fetch files", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const organizedFiles = allFiles.reduce((acc, file) => {
    const origin = file.origin;
    if (!acc[origin]) acc[origin] = [];
    acc[origin].push(file);
    return acc;
  }, {});

  const [folderFiles, setFolderFiles] = useState([]);

  const fetchFilesByOrigin = async (origin, searchTerm = "") => {
    setLoading(true);
    try {
      // Try new API first, fallback to filtering existing data
      try {
        const res = await axios.get(`/organized-uploads/${encodeURIComponent(origin)}?search=${encodeURIComponent(searchTerm)}`);
        const files = (res?.data?.data || []).map(file => ({
          key: file.id,
          id: file.id,
          name: file.name || "-",
          ext: file.ext || "",
          size: file.size || 0,
          updatedAt: file.updatedAt,
          url: file.url,
          related: file.related || [],
          projectInfo: file.projectInfo
        }));
        setFolderFiles(files);
      } catch (apiErr) {
        // Fallback to filtering from allFiles
        const filtered = (organizedFiles[origin] || []).filter(file => 
          file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          file.projectInfo.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFolderFiles(filtered);
      }
    } catch (err) {
      console.error("Failed to fetch files by origin", err);
      setFolderFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedFolder) {
      fetchFilesByOrigin(selectedFolder, search);
    }
  }, [selectedFolder, search]);

  const handleDownload = (file) => {
    if (!file.url) return;
    const url = file.url?.startsWith("http") ? file.url : `${STRAPI_URL}${file.url}`;
    const filename = `${file.projectInfo.name}_${file.projectInfo.id}${file.ext}`;
    saveAs(url, filename);
  };

  const handleView = (file) => {
    if (!file.url) return;

    const ext = (file.ext || "").toLowerCase();
    const fullUrl = file.url.startsWith("http") ? file.url : `${STRAPI_URL}${file.url}`;

    // Images: show directly
    if (ext.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg)$/)) {
      setPreviewFile({ ...file, fullUrl });
      setPreviewVisible(true);
      return;
    }

    // For all non-image files, go to dedicated file viewer page
    navigate(`/quick-drive/file/${file.id}`);
  };

  const renderPreviewContent = () => {
    if (!previewFile) return null;

    const ext = (previewFile.ext || "").toLowerCase();

    if (ext.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg)$/)) {
      return (
        <img
          src={previewFile.fullUrl}
          alt={previewFile.name}
          style={{ maxWidth: "100%", maxHeight: "70vh", objectFit: "contain" }}
        />
      );
    }
    
    if (ext.match(/\.(doc|docx|ppt|pptx|xls|xlsx)$/)) {
      return (
        <iframe
          src={previewFile.fullUrl}
          style={{ width: "100%", height: "70vh", border: "none" }}
          title={previewFile.name}
        />
      );
    }
    
    return <Text>Preview not available for this file type.</Text>;
  };

  const columns = [
    {
      title: "File",
      dataIndex: "name",
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.ext} • {sizeLabel(record.size)}
          </Text>
        </Space>
      ),
    },
    {
      title: "Project/ID",
      dataIndex: "projectInfo",
      render: (projectInfo) => (
        <Space direction="vertical" size={0}>
          <Text>{projectInfo.name}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>ID: {projectInfo.id}</Text>
        </Space>
      ),
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      width: 180,
      render: (v) => (v ? dayjs(v).format("YYYY-MM-DD HH:mm") : "-"),
    },
    {
      title: "Actions",
      dataIndex: "actions",
      width: 140,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record)}
          >
            Download
          </Button>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            View
          </Button>
        </Space>
      ),
    },
  ];

  if (selectedFolder) {
    return (
      <div style={{ padding: 0 }}>
        <Helmet>
          <title>{selectedFolder} | All Uploads</title>
        </Helmet>

        <Breadcrumb style={{ marginBottom: 12, lineHeight: "32px" }}>
          <Breadcrumb.Item>
            <Link to="/quick-drive/dashboard">Quick Drive</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Button type="link" onClick={() => setSelectedFolder(null)} style={{ padding: 0 }}>
              All Uploads
            </Button>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{selectedFolder}</Breadcrumb.Item>
        </Breadcrumb>

        <PageHeader
          title={selectedFolder}
          style={{ padding: 0, marginBottom: 16 }}
          extra={[
            <Button key="back" onClick={() => setSelectedFolder(null)}>
              Back to Folders
            </Button>
          ]}
        />

        <div
          style={{
            marginBottom: 24,
            padding: "8px 0 12px",
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "center",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Input
            placeholder="Search files or projects..."
            style={{ width: 320, height: 40 }}
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button onClick={() => setSearch("")} style={{ height: 40 }}>
            Clear
          </Button>
        </div>

        <Table
          loading={loading}
          columns={columns}
          dataSource={folderFiles}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
          }}
          rowKey="key"
        />
        
        <Modal
          title={previewFile?.name || "Preview"}
          open={previewVisible}
          onCancel={() => setPreviewVisible(false)}
          footer={[
            previewFile && (
              <Button key="download" onClick={() => handleDownload(previewFile)}>
                Download
              </Button>
            ),
            previewFile?.fullUrl && (
              <Button
                key="open"
                type="primary"
                onClick={() => window.open(previewFile.fullUrl, "_blank")}
              >
                Open in New Tab
              </Button>
            ),
            <Button key="close" onClick={() => setPreviewVisible(false)}>
              Close
            </Button>,
          ].filter(Boolean)}
          width={800}
          centered
        >
          {renderPreviewContent()}
        </Modal>
      </div>
    );
  }

  return (
    <div style={{ padding: 0 }}>
      <Helmet>
        <title>All Uploads | Quick Drive</title>
      </Helmet>

      <Breadcrumb style={{ marginBottom: 12, lineHeight: "32px" }}>
        <Breadcrumb.Item>
          <Link to="/quick-drive/dashboard">Quick Drive</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>All Uploads</Breadcrumb.Item>
      </Breadcrumb>

      <PageHeader
        title="All Uploads"
        style={{ padding: 0, marginBottom: 16 }}
      />

      <Row gutter={[12, 12]}>
        {Object.entries(organizedFiles).map(([origin, files]) => (
          <Col xs={24} sm={12} md={8} lg={6} key={origin}>
            <Card
              hoverable
              onClick={() => {
                setSelectedFolder(origin);
                setSearch("");
              }}
              style={{ textAlign: "center", cursor: "pointer" }}
              bodyStyle={{ padding: 20 }}
            >
              <FolderOutlined style={{ fontSize: 48, color: "#1890ff", marginBottom: 16 }} />
              <Title level={4} style={{ margin: 0, marginBottom: 8 }}>
                {origin}
              </Title>
              <Text type="secondary">
                {files.length} file{files.length !== 1 ? 's' : ''}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>

      {Object.keys(organizedFiles).length === 0 && !loading && (
        <div style={{ textAlign: "center", padding: 48 }}>
          <FileOutlined style={{ fontSize: 48, color: "#d9d9d9", marginBottom: 16 }} />
          <Title level={4} type="secondary">No files found</Title>
          <Text type="secondary">Upload some files to see them organized here.</Text>
        </div>
      )}
      
      <Modal
        title={previewFile?.name || "Preview"}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          previewFile && (
            <Button key="download" onClick={() => handleDownload(previewFile)}>
              Download
            </Button>
          ),
          previewFile?.fullUrl && (
            <Button
              key="open"
              type="primary"
              onClick={() => window.open(previewFile.fullUrl, "_blank")}
            >
              Open in New Tab
            </Button>
          ),
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            Close
          </Button>,
        ].filter(Boolean)}
        width={800}
        centered
      >
        {renderPreviewContent()}
      </Modal>
    </div>
  );
};

export default AllUploads;
