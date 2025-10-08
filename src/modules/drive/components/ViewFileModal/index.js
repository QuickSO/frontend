import { useState, useEffect } from "react";
import { Button } from "antd";
import { STRAPI_URL } from "../../../../constants";
import Lightbox from "react-awesome-lightbox";
import { TfiClose } from "react-icons/tfi";
import { DownloadOutlined } from "@ant-design/icons";
import Papa from "papaparse";
import { axios } from "../../../../App";
import { v4 } from "uuid";
import { useSelector } from "react-redux";

// --- PDF Viewer ---
const PdfViewer = ({ url, height }) => (
  <iframe
    src={`https://docs.google.com/viewer?url=${url}&embedded=true`}
    frameBorder="0"
    width="100%"
    height={height}
  ></iframe>
);

// --- Office Viewer ---
const OfficeViewer = ({ url, height }) => (
  <iframe
    src={`https://view.officeapps.live.com/op/embed.aspx?src=${url}`}
    width="100%"
    height={height}
    frameBorder="0"
  ></iframe>
);

// --- CSV Viewer ---
const CsvFileViewer = ({ url, height }) => {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);

  const fetchFileContent = () => {
    Papa.parse(url, {
      download: true,
      header: true,
      dynamicTyping: true,
      complete: handleDataChange,
    });
  };

  const handleDataChange = (file) => {
    setData(file.data);
    setColumns(file?.meta?.fields);
  };

  useEffect(() => {
    fetchFileContent();
  }, []);

  return (
    <div style={{ height, overflowY: "auto" }}>
      <table className="csv-file-viewer">
        <thead>
          <tr>
            {columns?.map((column, index) => (
              <th key={index}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data
            ?.filter((row) => Object.keys(row)?.length > 0)
            ?.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {Object.keys(row).map((key, keyIndex) => (
                  <td key={keyIndex}>{row[key]}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};




// --- Window Size Hook ---
function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}

// --- File Type Detection ---
const getFileType = (mimeType, ext) => {
  if (mimeType?.startsWith("image/")) return "image";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType === "text/csv") return "csv";
  if (
    mimeType?.includes("msword") ||
    mimeType?.includes("officedocument.wordprocessingml.document") ||
    mimeType?.includes("ms-excel") ||
    mimeType?.includes("officedocument.spreadsheetml.sheet") ||
    mimeType?.includes("ms-powerpoint")
  )
    return "office";
  if (mimeType === "model/ifc" || ext === ".ifc") return "ifc";
  return "unknown";
};

// --- Main Viewer Modal ---
const ViewFileModal = ({
  visible,
  onClose,
  data = {},
  onDownload = () => { },
}) => {
  const auth = useSelector((state) => state?.auth);
  const size = useWindowSize();
  const title = `${data?.name}${data?.attachment?.ext}`;
  const url = `${STRAPI_URL}${data?.attachment?.url}`;
  const fileType = getFileType(data?.attachment?.mime, data?.attachment?.ext);

  const writeLog = async () => {
    try {
      await axios.post(`/file-item-logs`, {
        data: {
          file_item: data?.id,
          uid: v4(),
          actor_uid: auth?.user?.uid,
          event_name: "VIEW",
          event_data: {
            username: auth?.user?.username,
          },
        },
      });
    } catch (error) {
      console.error("View log failed:", error);
    }
  };

  useEffect(() => {
    if (visible) writeLog();
  }, [visible]);

  if (!visible) return null;

  if (fileType === "image") {
    return <Lightbox image={url} title={title} onClose={onClose} />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>{title}</h3>
        <div style={styles.buttons}>
          <div className="file-viewer-button" onClick={onDownload}>
            <DownloadOutlined style={styles.buttonIcon} />
          </div>
          <div className="file-viewer-button" onClick={onClose}>
            <TfiClose style={styles.buttonIcon} />
          </div>
        </div>
      </div>

      <div style={styles.body}>
        {fileType === "pdf" && (
          <PdfViewer url={url} height={size?.height - 50} />
        )}

        {fileType === "office" && (
          <OfficeViewer url={url} height={size?.height - 50} />
        )}

        {fileType === "csv" && (
          <CsvFileViewer url={url} height={size?.height - 50} />
        )}
        {fileType === "unknown" && (
          <div style={styles.blank}>
            <p style={styles.blankMessage}>
              The preview for this file is not available. Please download it.
            </p>
            <Button type="primary" onClick={onDownload}>
              Download
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Styles ---
const styles = {
  container: {
    width: "100%",
    height: "100%",
    position: "fixed",
    top: 0,
    left: 0,
    background: "rgba(0,0,0,0.8)",
    zIndex: 999,
  },
  header: {
    height: 50,
    color: "white",
    background: "rgba(0,0,0,0.9)",
    display: "flex",
    alignItems: "center",
    paddingLeft: "0.8em",
    justifyContent: "space-between",
    boxShadow: "0px 1px 5px 0px #111",
  },
  body: {},
  title: {
    color: "white",
    fontSize: "1.1em",
  },
  buttons: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    paddingRight: "1rem",
  },
  buttonIcon: {
    margin: "0 auto",
    fontSize: 18,
    color: "white",
    cursor: "pointer",
  },
  blank: {
    color: "white",
    textAlign: "center",
    padding: 32,
  },
  blankMessage: {
    marginBottom: 12,
  },
};

export default ViewFileModal;
