import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-setup",
      title: "Home",
    },
    {
      path: `/quick-setup/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Add New ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 12,
      component: "input",
      label: "Name",
      name: "name",
      required: true,
      placeholder: "Enter name",
      rules: [
        {
          required: true,
          message: "Name is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Short Name",
      name: "short_name",
      required: true,
      placeholder: "Enter short name",
      rules: [
        {
          required: true,
          message: "Short name is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Account Name",
      name: "account_name",
      placeholder: "Account Name",
      required: true,
      rules: [
        {
          required: true,
          message: "Account name is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Account Number",
      name: "account_number",
      placeholder: "Account Number",
      required: true,
      rules: [
        {
          required: true,
          message: "Account number is required!",
        },
        {
          pattern: /^[0-9]+$/,
          message: " must be a number!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Branch",
      name: "branch",
      placeholder: "Enter Your Branch",
      required: true,
      rules: [
        {
          required: true,
          message: "Branch is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "IFC number",
      name: "ifc_number",
      placeholder: "Enter Your IFC number",
      required: true,
      rules: [
        {
          required: true,
          message: "IFC number is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "MICR number",
      name: "micr_number",
      placeholder: "Enter Your MICR number",
      required: true,
      rules: [
        {
          required: true,
          message: "MICR number is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Swift Code",
      name: "swift_code",
      placeholder: "Enter Your Swift Code",
      required: true,
      rules: [
        {
          required: true,
          message: "Swift Code is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Description",
      name: "description",
      placeholder: "Enter description",
      rows: 5,
    },
  ],
  actions: {
    onBack: () => navigate(`/quick-setup/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: {
            ...values,
            uid: v4(),
            // creator: auth?.user?.id,
          },
        });

        if (response?.data) {
          return {
            success: true,
            message: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`,
        };
      }
    },
  },
});
