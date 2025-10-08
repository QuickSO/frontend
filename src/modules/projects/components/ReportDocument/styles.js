import { StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  pageTitle: {
    fontSize: 14,
    marginBottom: 6,
    marginTop: 12,
    borderBottom: "2px dashed #ddd",
    paddingBottom: 6,
  },
  normalPage: {
    padding: 32,
  },
  dateTitle: {
    fontSize: 13,
    marginTop: 3,
    marginBottom: 3,
    fontWeight: "bold",
  },
  // FRONT PAGE
  frontPage: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  frontPageTitle: {
    fontSize: 42,
    border: "3px solid #111",
    padding: "16px 24px",
    margin: "16px 0",
  },
  frontPageSubtitle: {
    color: "#888",
    marginBottom: 12,
  },
  frontPageLogo: {
    width: 100,
    height: 100,
  },
  // TASK STATUS
  stats: {
    flexDirection: "row",
  },
  card: {
    padding: 12,
    border: "2px solid #eee",
    fontSize: 10,
    margin: 6,
    overflow: "hidden",
    textAlign: "center",
    flex: 1,
    backgroundColor: "#eee",
  },
  cardValue: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardTitle: {
    textAlign: "center",
  },
});

export default styles;
