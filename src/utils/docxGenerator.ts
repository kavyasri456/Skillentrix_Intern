import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from "docx";
import { CandidateEvaluation } from "../types";

/**
 * Generates and triggers download of a professionally styled DOCX report
 */
export async function downloadAsDocx(evalData: CandidateEvaluation, jobTitle: string) {
  const candidateName = evalData.candidateName || "Candidate";
  const safeFileName = `Screening_Report_${candidateName.replace(/[^a-zA-Z0-9]/g, "_")}.docx`;

  // Color Palette Constants
  const COLOR_PRIMARY = "4F46E5";   // Indigo 600
  const COLOR_SECONDARY = "0F172A"; // Slate 900
  const COLOR_MUTED = "64748B";     // Slate 500
  const COLOR_DARK = "334155";      // Slate 700
  const COLOR_LIGHT_BG = "F8FAFC";  // Slate 50

  // Border style helper for structured tables
  const thinBorder = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: "E2E8F0", // Slate 200
  };

  const noBorder = {
    style: BorderStyle.NONE,
    size: 0,
    color: "FFFFFF",
  };

  // Helper to create a styled section heading
  const createSectionHeading = (title: string): Paragraph => {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 360, after: 120 },
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 26, // 13pt
          color: COLOR_PRIMARY,
          font: "Helvetica",
        }),
      ],
    });
  };

  // Helper to create a bullet/list item
  const createBulletItem = (text: string, prefix = "• "): Paragraph => {
    return new Paragraph({
      spacing: { before: 60, after: 60 },
      indent: { left: 240 },
      children: [
        new TextRun({
          text: `${prefix}`,
          bold: true,
          color: COLOR_PRIMARY,
          font: "Helvetica",
        }),
        new TextRun({
          text: text,
          color: COLOR_DARK,
          font: "Helvetica",
          size: 21, // 10.5pt
        }),
      ],
    });
  };

  // Helper to create table headers
  const createTableHeaderCell = (text: string, widthPercent: number): TableCell => {
    return new TableCell({
      width: { size: widthPercent, type: WidthType.PERCENTAGE },
      shading: { fill: "EEF2F6" },
      borders: {
        top: thinBorder,
        bottom: thinBorder,
        left: thinBorder,
        right: thinBorder,
      },
      margins: { top: 120, bottom: 120, left: 180, right: 180 },
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: text,
              bold: true,
              size: 19, // 9.5pt
              color: COLOR_SECONDARY,
              font: "Helvetica",
            }),
          ],
        }),
      ],
    });
  };

  // Helper to create table body cell
  const createTableBodyCell = (text: string, widthPercent: number, isMuted = false): TableCell => {
    return new TableCell({
      width: { size: widthPercent, type: WidthType.PERCENTAGE },
      borders: {
        top: thinBorder,
        bottom: thinBorder,
        left: thinBorder,
        right: thinBorder,
      },
      margins: { top: 100, bottom: 100, left: 180, right: 180 },
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: text || "N/A",
              size: 20, // 10pt
              color: isMuted ? COLOR_MUTED : COLOR_DARK,
              font: "Helvetica",
            }),
          ],
        }),
      ],
    });
  };

  // Create document elements list
  const childrenElements: any[] = [];

  // 1. Header Block (Document Title)
  childrenElements.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: 60 },
      children: [
        new TextRun({
          text: "AI TALENT SCREENER",
          bold: true,
          size: 18, // 9pt
          color: COLOR_PRIMARY,
          characterSpacing: 24, // custom tracking
          font: "Helvetica",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 200 },
      children: [
        new TextRun({
          text: "Candidate Evaluation Report",
          bold: true,
          size: 40, // 20pt
          color: COLOR_SECONDARY,
          font: "Helvetica",
        }),
      ],
    })
  );

  // 2. Candidate Info Grid Table
  const infoTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    margins: { top: 140, bottom: 140, left: 200, right: 200 },
    rows: [
      // Row 1: Candidate Name & Job Title
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: COLOR_LIGHT_BG },
            borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Candidate Name\n", bold: true, size: 18, color: COLOR_MUTED, font: "Helvetica" }),
                  new TextRun({ text: candidateName, bold: true, size: 24, color: COLOR_SECONDARY, font: "Helvetica" }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: COLOR_LIGHT_BG },
            borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Target Position\n", bold: true, size: 18, color: COLOR_MUTED, font: "Helvetica" }),
                  new TextRun({ text: jobTitle || "Target Role", bold: true, size: 24, color: COLOR_SECONDARY, font: "Helvetica" }),
                ],
              }),
            ],
          }),
        ],
      }),
      // Row 2: Contact Info & Screening Details
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: COLOR_LIGHT_BG },
            borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Contact Information\n", bold: true, size: 18, color: COLOR_MUTED, font: "Helvetica" }),
                  new TextRun({ text: `Email: ${evalData.candidateEmail || "N/A"}\n`, size: 20, color: COLOR_DARK, font: "Helvetica" }),
                  new TextRun({ text: `Phone: ${evalData.candidatePhone || "N/A"}`, size: 20, color: COLOR_DARK, font: "Helvetica" }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: COLOR_LIGHT_BG },
            borders: { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Screening Evaluation\n", bold: true, size: 18, color: COLOR_MUTED, font: "Helvetica" }),
                  new TextRun({ text: `Recommendation: `, size: 20, color: COLOR_DARK, font: "Helvetica" }),
                  new TextRun({ text: `${evalData.recommendation}\n`, bold: true, size: 20, color: COLOR_PRIMARY, font: "Helvetica" }),
                  new TextRun({ text: `Profile Match Score: `, size: 20, color: COLOR_DARK, font: "Helvetica" }),
                  new TextRun({ text: `${evalData.matchScore}%`, bold: true, size: 20, color: COLOR_PRIMARY, font: "Helvetica" }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  childrenElements.push(infoTable);
  childrenElements.push(new Paragraph({ spacing: { after: 120 } })); // spacer

  // 3. Executive Summary
  childrenElements.push(
    createSectionHeading("Candidate Summary"),
    new Paragraph({
      spacing: { before: 100, after: 180 },
      children: [
        new TextRun({
          text: evalData.summary || "No executive summary available.",
          color: COLOR_DARK,
          font: "Helvetica",
          size: 21, // 10.5pt
        }),
      ],
    })
  );

  // 4. Skills Analysis Table
  childrenElements.push(createSectionHeading("Role-Specific Skills Analysis"));

  const skillsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Headers
      new TableRow({
        children: [
          createTableHeaderCell("Skill Category", 30),
          createTableHeaderCell("Identified Technologies & Methodologies", 70),
        ],
      }),
      // Matched Skills
      new TableRow({
        children: [
          createTableBodyCell("Matched Skills", 30, false),
          createTableBodyCell((evalData.matchedSkills || []).join(", ") || "None flagged", 70, false),
        ],
      }),
      // Missing Skills
      new TableRow({
        children: [
          createTableBodyCell("Missing/Required Skills", 30, false),
          createTableBodyCell((evalData.missingSkills || []).join(", ") || "None flagged", 70, false),
        ],
      }),
      // Additional Skills
      new TableRow({
        children: [
          createTableBodyCell("Additional/Surplus Skills", 30, false),
          createTableBodyCell((evalData.additionalSkills || []).join(", ") || "None flagged", 70, false),
        ],
      }),
    ],
  });

  childrenElements.push(skillsTable);
  childrenElements.push(new Paragraph({ spacing: { after: 120 } }));

  // 5. Strengths and Weaknesses (Key Gaps)
  childrenElements.push(createSectionHeading("Key Candidate Strengths"));
  if (evalData.strengths && evalData.strengths.length > 0) {
    evalData.strengths.forEach((strength) => {
      childrenElements.push(createBulletItem(strength));
    });
  } else {
    childrenElements.push(createBulletItem("No distinct strengths noted.", "• "));
  }

  childrenElements.push(createSectionHeading("Targeted Gaps & Areas for Improvement"));
  if (evalData.areasForImprovement && evalData.areasForImprovement.length > 0) {
    evalData.areasForImprovement.forEach((improvement) => {
      childrenElements.push(createBulletItem(improvement));
    });
  } else if (evalData.weaknesses && evalData.weaknesses.length > 0) {
    evalData.weaknesses.forEach((weakness) => {
      childrenElements.push(createBulletItem(weakness));
    });
  } else {
    childrenElements.push(createBulletItem("No key gaps or development areas noted.", "• "));
  }

  // 6. Recommended Interview Questions
  const recommendedQuestions = evalData.recommendedQuestions || [];
  if (recommendedQuestions.length > 0) {
    childrenElements.push(createSectionHeading("Recommended Interview Questions"));
    recommendedQuestions.forEach((q, idx) => {
      childrenElements.push(createBulletItem(q, `${idx + 1}. `));
    });
  }

  // 7. Footer details
  childrenElements.push(
    new Paragraph({ spacing: { before: 400 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `---------------------------------------------------\n`,
          color: COLOR_MUTED,
          size: 16,
          font: "Helvetica",
        }),
        new TextRun({
          text: `Generated via automated AI Talent Screener\nReport Date: ${new Date().toLocaleDateString(undefined, { dateStyle: "long" })}\n`,
          color: COLOR_MUTED,
          size: 18,
          font: "Helvetica",
        }),
      ],
    })
  );

  // Construct Document
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        children: childrenElements,
      },
    ],
  });

  // Pack document to Blob and trigger browser download
  const blob = await Packer.toBlob(doc);
  const downloadUrl = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", downloadUrl);
  downloadAnchor.setAttribute("download", safeFileName);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  document.body.removeChild(downloadAnchor);
  URL.revokeObjectURL(downloadUrl);
}
