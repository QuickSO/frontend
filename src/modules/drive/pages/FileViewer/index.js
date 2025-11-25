import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Button, Spin, Typography, Space } from "antd";
import { ArrowLeftOutlined, DownloadOutlined } from "@ant-design/icons";
import { Helmet } from "react-helmet";
import { saveAs } from "file-saver";
import { axios } from "../../../../App";
import { STRAPI_URL } from "../../../../constants";

const { Title } = Typography;

const FileViewer = () => {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const viewOnly = searchParams.get("viewOnly") === "1";
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const res = await axios.get(`/upload/files/${fileId}`);
        const fileData = res.data?.data || res.data;
        const attrs = fileData?.attributes || fileData;
        const fileInfo = {
          id: fileData?.id || attrs?.id,
          name: attrs?.name,
          url: attrs?.url,
          ext: attrs?.ext,
          size: attrs?.size
        };

        setFile(fileInfo);

        const ext = (fileInfo.ext || "").toLowerCase();
        const isPreviewable = ext.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg|pdf)$/);

        if (isPreviewable && fileInfo.url) {
          const directUrl = fileInfo.url.startsWith("http")
            ? fileInfo.url
            : `${STRAPI_URL}${fileInfo.url}`;

          try {
            const response = await fetch(directUrl, { credentials: "include" });
            if (!response.ok) {
              // If we cannot fetch as blob (CORS or auth), fall back to direct URL
              setPreviewUrl(directUrl);
              return;
            }
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            objectUrlRef.current = objectUrl;
            setPreviewUrl(objectUrl);
          } catch (blobErr) {
            console.error("Failed to create blob URL for preview, falling back to direct URL", blobErr);
            setPreviewUrl(directUrl);
          }
        }
      } catch (err) {
        console.error("Failed to fetch file", err);
      } finally {
        setLoading(false);
      }
    };
    if (fileId) fetchFile();

    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [fileId]);

  const handleDownload = () => {
    if (!file?.url) return;
    const url = file.url?.startsWith("http") ? file.url : `${STRAPI_URL}${file.url}`;
    saveAs(url, file.name);
  };

  const renderContent = () => {
    if (!file) return null;

    const url = previewUrl;
    const ext = (file.ext || '').toLowerCase();
    
    if (ext.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg)$/)) {
      return (
        <img
          src={url}
          alt={file.name}
          style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }}
        />
      );
    } else if (ext === '.pdf') {
      return (
        <iframe
          src={url}
          style={{ width: '100%', height: '80vh', border: 'none' }}
          title={file.name}
        />
      );
    }
    
    return <div>Preview not available for this file type.</div>;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Helmet>
        <title>{file?.name || 'File Viewer'} | Quick Drive</title>
      </Helmet>

      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          Back
        </Button>
        {!viewOnly && (
          <Button icon={<DownloadOutlined />} onClick={handleDownload}>
            Download
          </Button>
        )}
      </Space>

      <Title level={3}>{file?.name}</Title>

      <div style={{ textAlign: 'center', marginTop: 24 }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default FileViewer;
