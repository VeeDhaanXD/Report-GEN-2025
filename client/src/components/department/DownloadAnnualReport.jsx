import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "../../styles/DownloadAnnualReports.css";

const DownloadAnnualReports = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [userDept, setUserDept] = useState("");

  useEffect(() => {
    const dept = localStorage.getItem("department");
    setUserDept(dept);

    const fetchReports = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/reports/annual");
        if (!response.ok) throw new Error("Failed to fetch reports");
        const data = await response.json();
        console.log("📦 Reports from backend:", data);
        setReports(data);
      } catch (error) {
        console.error("Error fetching annual reports:", error);
      }
    };

    fetchReports();
  }, []);

  // 🔍 filter by dept + search
  const filteredReports = reports.filter((report) => {
    const matchesDept = report.department === userDept;
    const matchesSearch = report.eventName?.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesSearch;
  });


const handleDownloadPDF = () => {
  if (filteredReports.length === 0) {
    alert("No reports to download!");
    return;
  }

  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text(`Annual Reports - ${userDept}`, 14, 20);

  let y = 30; // vertical position tracker

  filteredReports.forEach((report, index) => {
    doc.setFontSize(14);
    doc.text(`${index + 1}. ${report.eventName || "Untitled"}`, 14, y);
    y += 8;

    doc.setFontSize(11);
    doc.text(`Academic Year: ${report.academicYear || "N/A"}`, 20, y);
    y += 6;
    doc.text(`Organized By: ${report.organizedBy || "N/A"}`, 20, y);
    y += 6;
    doc.text(`Department: ${report.department || "N/A"}`, 20, y);
    y += 6;

    // 🔹 Include other internal details if present
    if (report.details) {
      const splitText = doc.splitTextToSize(`Details: ${report.details}`, 170);
      doc.text(splitText, 20, y);
      y += splitText.length * 6;
    }

    if (report.outcomes) {
      const splitText = doc.splitTextToSize(`Outcomes: ${report.outcomes}`, 170);
      doc.text(splitText, 20, y);
      y += splitText.length * 6;
    }

    if (report.participants) {
      const splitText = doc.splitTextToSize(
        `Participants: ${report.participants}`,
        170
      );
      doc.text(splitText, 20, y);
      y += splitText.length * 6;
    }

    // Add some spacing between reports
    y += 10;

    // 📝 If near bottom of page, add new page
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save(`${userDept}_annual_reports.pdf`);
};


  return (
    <div className="annual-reports-container">
      <h2>Annual Reports</h2>

      {/* 🔍 Search Bar */}
      <div className="search">
        <input
          type="text"
          placeholder="Search by Event Name"
          className="search-bar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="text"
          placeholder="Search by Organization"
          className="search-bar"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 📋 Reports Table */}
      <table className="reports-table">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Title</th>
            <th>Year</th>
            <th>Organized By</th>
          </tr>
        </thead>
        <tbody>
          {filteredReports.length > 0 ? (
            filteredReports.map((report, index) => (
              <tr key={report._id || index}>
                <td>{index + 1}</td>
                <td>{report.eventName || "Untitled"}</td>
                <td>{report.academicYear || "N/A"}</td>
                <td>{report.organizedBy || "N/A"}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: "center", color: "#666" }}>
                No reports found for {userDept}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ⬇️ Single Download Button */}
      <button className="download-btn" onClick={handleDownloadPDF}>
        Download Reports
      </button>
    </div>
  );
};

export default DownloadAnnualReports;
