import { StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  table: {
    fontSize: 10,
    border: "1px solid #111",
    marginTop: 6,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#eee",
    borderBottom: "1px solid #111",
  },
  tableHeaderCell: {
    flex: 1,
    padding: 3,
    textAlign: "left",
    margin: 0,
    borderLeft: "1px solid #111",
    lineHeight: 1.4,
  },
  tableHeaderCellCenter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #111",
  },
  tableRowCell: {
    flex: 1,
    padding: 3,
    textAlign: "left",
    margin: 0,
    borderLeft: "1px solid #111",
  },
  tableRowCellCenter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default styles;
