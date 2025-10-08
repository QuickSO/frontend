import React, { useEffect, useState } from "react";
import { DataTable } from "../../../components";
import { useLocation, useNavigate } from "react-router-dom";
import { Space, Button, Popconfirm, Tooltip, notification, Input } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import qs from "qs";
import config from "./config"; // list config (already merged with ../config)
import { axios } from "../../../../../App";
import _ from "lodash";
import { MAX_PAGINATION_LIMIT } from "../../../../../constants";

const Page = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [pagination, setPagination] = useState({ pageSize: 10 });

  const fetchData = async (filters = null) => {
    try {
      setLoading(true);

      const queryObject = {
        populate: "*",
        sort: ["task_code:asc", "bl_project_start:asc"],
        pagination: { limit: MAX_PAGINATION_LIMIT },
      };

      if (!_.isEmpty(filters)) queryObject["filters"] = filters;

      const res = await axios.get(
        `${config?.slugs?.plural}?${qs.stringify(queryObject)}`
      );

      const rows =
        res?.data?.data?.map((item) => ({
          id: item?.id,
          ...item?.attributes,
        })) || [];

      setData(rows);
      setTotal(res?.data?.meta?.pagination?.total || 0);
      setPagination({
        ...res?.data?.meta?.pagination,
        pageSize: 10,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    await onSearch();
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`${config?.slugs?.plural}/${id}`);
      notification.success({
        message: `Remove ${config?.entityNames?.singular}`,
        description: `Remove ${config?.entityNames?.singular} successfully!`,
      });
      await refreshData();
    } catch (e) {
      notification.error({
        message: `Remove ${config?.entityNames?.singular}`,
        description: `Remove ${config?.entityNames?.singular} failed!`,
      });
    }
  };

  // Build Strapi filters from keyword
  const buildFiltersFromKeyword = (keywordRaw) => {
    const keyword = (keywordRaw ?? "").trim();
    if (!keyword) return {};

    // numeric search support for number fields
    const num = Number(keyword);
    const numericFilters = Number.isFinite(num)
      ? [
          { weightages: { $eq: num } },
          { scope: { $eq: num } },
          { completed: { $eq: num } },
        ]
      : [];

    return {
      $or: [
        { task_code: { $containsi: keyword } },
        { contract_short_name: { $containsi: keyword } },
        { structure_type_fk: { $containsi: keyword } },
        { structure: { $containsi: keyword } },
        { component: { $containsi: keyword } },
        { component_id: { $containsi: keyword } },
        { activity_name: { $containsi: keyword } },
        { unit: { $containsi: keyword } },
        // dates as plain contains (user may type 12-11-2025 etc.)
        { bl_project_start: { $containsi: keyword } },
        { bl_project_finish: { $containsi: keyword } },
        ...numericFilters,
      ],
    };
  };

  const onSearch = (kw) => {
    setSearched(true);
    const keyword = searchValues?.keyword ?? kw ?? "";
    fetchData(buildFiltersFromKeyword(keyword));
  };

  const onReset = () => {
    setSearchValues({});
    fetchData({});
    setSearched(false);
  };

  const getResultsMessage = () => {
    if (!_.isEmpty(searchValues) && !loading && searched) {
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

  useEffect(() => {
    // optional deep-link search (kept same pattern as RFIs)
    if (location?.state?.data?.name) {
      const kw = location.state.data.name?.split("-")?.[1]?.trim();
      setSearchValues({ keyword: kw });
      onSearch(kw);
    } else {
      fetchData({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.state?.data]);

  return (
    <DataTable
      data={data}
      config={{
        ...config,
        columns: config?.columns.concat({
          title: "Actions",
          width: 100,
          selectable: false,
          render: ({ id }) => (
            <Space>
              <Tooltip placement="bottom" title={`Edit ${config?.entityNames?.singular}`}>
                <Button
                  icon={<EditOutlined />}
                  onClick={() =>
                    navigate(`/quick-projects/${config?.slugs?.plural}/edit/${id}`)
                  }
                />
              </Tooltip>

              <Popconfirm
                title={`Are you sure to remove this ${config?.entityNames?.singular}?`}
                okText="Yes"
                cancelText="No"
                onConfirm={() => deleteItem(id)}
              >
                <Tooltip placement="bottom" title={`Remove ${config?.entityNames?.singular}`}>
                  <Button type="danger" icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>
            </Space>
          ),
        }),
      }}
      loading={loading}
      pagination={pagination}
      actions={{
        onAdd: () => navigate(`/quick-projects/${config?.slugs?.plural}/add`),
        onRefresh: refreshData,
      }}
      Toolbar={
        <div className="toolbar">
          <Input
            value={searchValues?.keyword}
            placeholder="Search by code, activity, component, unit, etc."
            onChange={(e) =>
              setSearchValues((prev) => ({ ...prev, keyword: e.target.value }))
            }
          />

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
    />
  );
};

export default Page;
