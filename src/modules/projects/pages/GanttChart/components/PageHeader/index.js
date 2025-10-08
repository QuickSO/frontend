import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Space, Button, Row, Col, Input, DatePicker } from "antd";
import moment from "moment";
import { PlusOutlined } from "@ant-design/icons";

const DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss[Z]";

const PageHeader = ({ fetchData, onAdd }) => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    pageSize: 10,
  });
  const [total, setTotal] = useState(0);
  const [searchValues, setSearchValues] = useState({
    keyword: "",
    start_date: moment().startOf("month"),
    end_date: moment().endOf("month"),
  });

  const onSearch = () => {
    fetchData({
      $and: [
        {
          $or: [
            {
              name: {
                $containsi: searchValues?.keyword?.toLowerCase(),
              },
            },
            {
              description: {
                $containsi: searchValues?.keyword?.toLowerCase(),
              },
            },
          ],
        },
        {
          start_date: {
            $gte: moment(searchValues?.start_date).format(DATE_TIME_FORMAT),
          },
        },
        {
          end_date: {
            $lte: moment(searchValues?.end_date).format(DATE_TIME_FORMAT),
          },
        },
      ],
    });
  };

  const onReset = () => {
    setSearchValues({
      keyword: "",
      start_date: moment().startOf("month"),
      end_date: moment().endOf("month"),
    });
    fetchData(null);
  };

  return (
    <div className="toolbar">
      <Row gutter={16}>
        <Col span={10}>
          <label>Keyword</label>
          <Input
            value={searchValues?.keyword}
            placeholder="Search for keyword..."
            onChange={(e) =>
              setSearchValues((prev) => ({
                ...prev,
                keyword: e.target.value,
              }))
            }
          />
        </Col>

        <Col span={7}>
          <label>Start Date</label>
          <DatePicker
            onChange={(value) =>
              setSearchValues((prev) => ({
                ...prev,
                start_date: value,
              }))
            }
            value={searchValues?.start_date}
            placeholder="Select start date"
            style={styles.datePicker}
          />
        </Col>

        <Col span={7}>
          <label>End Date</label>
          <DatePicker
            onChange={(value) =>
              setSearchValues((prev) => ({
                ...prev,
                end_date: value,
              }))
            }
            value={searchValues?.end_date}
            placeholder="Select end date"
            style={styles.datePicker}
          />
        </Col>
      </Row>

      <div className="toolbar-buttons">
        <Button type="primary" onClick={onAdd} icon={<PlusOutlined />}>
          New Item
        </Button>

        <Space>
          <Button onClick={onReset}>Reset</Button>
          <Button type="primary" onClick={onSearch}>
            Search
          </Button>
        </Space>
      </div>
    </div>
  );
};

const styles = {
  datePicker: {
    width: "100%",
  },
};

export default PageHeader;
