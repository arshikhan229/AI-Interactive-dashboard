import { SheetSpreadsheet } from "../types";

export const SAMPLE_SPREADSHEET: SheetSpreadsheet = {
  id: "sample-saas-bi",
  title: "SaaS Business Intelligence (Sample)",
  tabs: [
    {
      name: "SaaS Monthly Metrics",
      headers: ["Month", "MRR ($)", "Active Users", "Churn Rate (%)", "CAC ($)", "NPS"],
      rawValues: [
        ["Month", "MRR ($)", "Active Users", "Churn Rate (%)", "CAC ($)", "NPS"],
        ["Jan", 12000, 1500, 2.5, 85, 45],
        ["Feb", 14500, 1850, 2.3, 80, 48],
        ["Mar", 18000, 2200, 2.1, 75, 50],
        ["Apr", 21500, 2700, 1.9, 70, 52],
        ["May", 26000, 3200, 1.8, 68, 55],
        ["Jun", 31000, 3900, 1.6, 65, 58],
        ["Jul", 37000, 4700, 1.5, 62, 60],
        ["Aug", 44000, 5600, 1.4, 60, 62],
        ["Sep", 52000, 6700, 1.3, 58, 65],
        ["Oct", 61000, 7900, 1.2, 55, 68],
        ["Nov", 72000, 9400, 1.1, 52, 70],
        ["Dec", 85000, 11200, 1.0, 50, 72]
      ],
      rows: [
        { "Month": "Jan", "MRR ($)": 12000, "Active Users": 1500, "Churn Rate (%)": 2.5, "CAC ($)": 85, "NPS": 45 },
        { "Month": "Feb", "MRR ($)": 14500, "Active Users": 1850, "Churn Rate (%)": 2.3, "CAC ($)": 80, "NPS": 48 },
        { "Month": "Mar", "MRR ($)": 18000, "Active Users": 2200, "Churn Rate (%)": 2.1, "CAC ($)": 75, "NPS": 50 },
        { "Month": "Apr", "MRR ($)": 21500, "Active Users": 2700, "Churn Rate (%)": 1.9, "CAC ($)": 70, "NPS": 52 },
        { "Month": "May", "MRR ($)": 26000, "Active Users": 3200, "Churn Rate (%)": 1.8, "CAC ($)": 68, "NPS": 55 },
        { "Month": "Jun", "MRR ($)": 31000, "Active Users": 3900, "Churn Rate (%)": 1.6, "CAC ($)": 65, "NPS": 58 },
        { "Month": "Jul", "MRR ($)": 37000, "Active Users": 4700, "Churn Rate (%)": 1.5, "CAC ($)": 62, "NPS": 60 },
        { "Month": "Aug", "MRR ($)": 44000, "Active Users": 5600, "Churn Rate (%)": 1.4, "CAC ($)": 60, "NPS": 62 },
        { "Month": "Sep", "MRR ($)": 52000, "Active Users": 6700, "Churn Rate (%)": 1.3, "CAC ($)": 58, "NPS": 65 },
        { "Month": "Oct", "MRR ($)": 61000, "Active Users": 7900, "Churn Rate (%)": 1.2, "CAC ($)": 55, "NPS": 68 },
        { "Month": "Nov", "MRR ($)": 72000, "Active Users": 9400, "Churn Rate (%)": 1.1, "CAC ($)": 52, "NPS": 70 },
        { "Month": "Dec", "MRR ($)": 85000, "Active Users": 11200, "Churn Rate (%)": 1.0, "CAC ($)": 50, "NPS": 72 }
      ]
    },
    {
      name: "Product Revenue & Sales",
      headers: ["Quarter", "Product", "Category", "Units Sold", "Revenue ($)", "Margin (%)"],
      rawValues: [
        ["Quarter", "Product", "Category", "Units Sold", "Revenue ($)", "Margin (%)"],
        ["Q1", "Alpha Cloud", "Software", 1200, 24000, 85],
        ["Q1", "Beta Server", "Infrastructure", 350, 42000, 60],
        ["Q1", "Gamma Suite", "Software", 800, 16000, 80],
        ["Q2", "Alpha Cloud", "Software", 1500, 30000, 85],
        ["Q2", "Beta Server", "Infrastructure", 400, 48000, 62],
        ["Q2", "Gamma Suite", "Software", 950, 19000, 80],
        ["Q3", "Alpha Cloud", "Software", 1800, 36000, 86],
        ["Q3", "Beta Server", "Infrastructure", 450, 54000, 65],
        ["Q3", "Gamma Suite", "Software", 1100, 22000, 82],
        ["Q4", "Alpha Cloud", "Software", 2400, 48000, 88],
        ["Q4", "Beta Server", "Infrastructure", 600, 72000, 68],
        ["Q4", "Gamma Suite", "Software", 1400, 28000, 85]
      ],
      rows: [
        { "Quarter": "Q1", "Product": "Alpha Cloud", "Category": "Software", "Units Sold": 1200, "Revenue ($)": 24000, "Margin (%)": 85 },
        { "Quarter": "Q1", "Product": "Beta Server", "Category": "Infrastructure", "Units Sold": 350, "Revenue ($)": 42000, "Margin (%)": 60 },
        { "Quarter": "Q1", "Product": "Gamma Suite", "Category": "Software", "Units Sold": 800, "Revenue ($)": 16000, "Margin (%)": 80 },
        { "Quarter": "Q2", "Product": "Alpha Cloud", "Category": "Software", "Units Sold": 1500, "Revenue ($)": 30000, "Margin (%)": 85 },
        { "Quarter": "Q2", "Product": "Beta Server", "Category": "Infrastructure", "Units Sold": 400, "Revenue ($)": 48000, "Margin (%)": 62 },
        { "Quarter": "Q2", "Product": "Gamma Suite", "Category": "Software", "Units Sold": 950, "Revenue ($)": 19000, "Margin (%)": 80 },
        { "Quarter": "Q3", "Product": "Alpha Cloud", "Category": "Software", "Units Sold": 1800, "Revenue ($)": 36000, "Margin (%)": 86 },
        { "Quarter": "Q3", "Product": "Beta Server", "Category": "Infrastructure", "Units Sold": 450, "Revenue ($)": 54000, "Margin (%)": 65 },
        { "Quarter": "Q3", "Product": "Gamma Suite", "Category": "Software", "Units Sold": 1100, "Revenue ($)": 22000, "Margin (%)": 82 },
        { "Quarter": "Q4", "Product": "Alpha Cloud", "Category": "Software", "Units Sold": 2400, "Revenue ($)": 48000, "Margin (%)": 88 },
        { "Quarter": "Q4", "Product": "Beta Server", "Category": "Infrastructure", "Units Sold": 600, "Revenue ($)": 72000, "Margin (%)": 68 },
        { "Quarter": "Q4", "Product": "Gamma Suite", "Category": "Software", "Units Sold": 1400, "Revenue ($)": 28000, "Margin (%)": 85 }
      ]
    },
    {
      name: "Department Statistics",
      headers: ["Department", "Headcount", "Avg Salary ($)", "Satisfaction Score (1-5)", "Remote Ratio (%)"],
      rawValues: [
        ["Department", "Headcount", "Avg Salary ($)", "Satisfaction Score (1-5)", "Remote Ratio (%)"],
        ["Engineering", 42, 115000, 4.2, 85],
        ["Sales & Marketing", 28, 85000, 3.8, 40],
        ["Product Management", 12, 110000, 4.5, 75],
        ["Design", 8, 95000, 4.3, 90],
        ["Customer Success", 18, 72000, 4.1, 100],
        ["Finance & Operations", 6, 92000, 3.9, 50]
      ],
      rows: [
        { "Department": "Engineering", "Headcount": 42, "Avg Salary ($)": 115000, "Satisfaction Score (1-5)": 4.2, "Remote Ratio (%)": 85 },
        { "Department": "Sales & Marketing", "Headcount": 28, "Avg Salary ($)": 85000, "Satisfaction Score (1-5)": 3.8, "Remote Ratio (%)": 40 },
        { "Department": "Product Management", "Headcount": 12, "Avg Salary ($)": 110000, "Satisfaction Score (1-5)": 4.5, "Remote Ratio (%)": 75 },
        { "Department": "Design", "Headcount": 8, "Avg Salary ($)": 95000, "Satisfaction Score (1-5)": 4.3, "Remote Ratio (%)": 90 },
        { "Department": "Customer Success", "Headcount": 18, "Avg Salary ($)": 72000, "Satisfaction Score (1-5)": 4.1, "Remote Ratio (%)": 100 },
        { "Department": "Finance & Operations", "Headcount": 6, "Avg Salary ($)": 92000, "Satisfaction Score (1-5)": 3.9, "Remote Ratio (%)": 50 }
      ]
    }
  ]
};

export const SAMPLE_ANALYSIS: Record<string, any> = {
  "SaaS Monthly Metrics": {
    summary: "This dataset tracks critical monthly SaaS operational indicators including financial, user engagement, and health metrics over a 12-month annual period.",
    insights: [
      {
        title: "Strong Exponential MRR Growth",
        description: "Monthly Recurring Revenue (MRR) climbed by over 600% from $12,000 in January to $85,000 in December, demonstrating exceptional financial product-market fit.",
        severity: "success"
      },
      {
        title: "Steady Customer Retention",
        description: "The Churn Rate fell consistently from 2.5% to a world-class 1.0% in December. This correlates with the continuous rise in Net Promoter Score (NPS) from 45 to 72.",
        severity: "success"
      },
      {
        title: "Highly Efficient CAC-to-LTV Ratio",
        description: "Customer Acquisition Cost (CAC) decreased from $85 to $50 over the year, indicating positive compounding organic loops and optimized marketing acquisition channels.",
        severity: "info"
      }
    ],
    recommendations: [
      {
        chartType: "line",
        title: "MRR Growth vs Active Users Trend",
        xAxisColumn: "Month",
        yAxisColumns: ["MRR ($)", "Active Users"],
        reason: "Shows the clean parallel trend between financial expansion and actual user adoption over the 12-month period."
      },
      {
        chartType: "bar",
        title: "Churn Rate vs NPS Health Check",
        xAxisColumn: "Month",
        yAxisColumns: ["Churn Rate (%)", "NPS"],
        reason: "Illustrates the negative correlation where rising customer satisfaction (NPS) helps suppress customer churn."
      }
    ]
  },
  "Product Revenue & Sales": {
    summary: "This sheet presents unit volumes, total revenues, and profit margins for different enterprise software and infrastructure products over four quarters of the fiscal year.",
    insights: [
      {
        title: "Beta Server Drives Top-line Revenues",
        description: "Beta Server (Infrastructure) generated the largest portion of sales, hitting a peak of $72,000 in Q4, but operates at lower average profit margins (60% to 68%) than Software products.",
        severity: "info"
      },
      {
        title: "Alpha Cloud is a High-Margin Catalyst",
        description: "Alpha Cloud Software generated $48,000 in Q4 and boasts premium 85%-88% profit margins, making it the most profitable asset in the portfolio.",
        severity: "success"
      }
    ],
    recommendations: [
      {
        chartType: "bar",
        title: "Total Sales Revenue by Product & Quarter",
        xAxisColumn: "Quarter",
        yAxisColumns: ["Revenue ($)"],
        reason: "Visualizes sales progression across quarters and highlights the quarterly seasonal demand surge in Q4."
      }
    ]
  },
  "Department Statistics": {
    summary: "An organizational breakdown of modern workforce distribution, compensation, employee sentiment, and workplace flexibility ratios across core company departments.",
    insights: [
      {
        title: "Engineering Leads Scale & Budget",
        description: "Engineering is the largest department with 42 employees and receives the highest average compensation ($115,000), representing a significant operational investment.",
        severity: "info"
      },
      {
        title: "High Remote Ratio Correlates with satisfaction",
        description: "Departments with 85%+ remote flexibility (Customer Success at 100%, Design at 90%, Engineering at 85%) present some of the highest employee satisfaction scores (4.1 - 4.5).",
        severity: "success"
      }
    ],
    recommendations: [
      {
        chartType: "pie",
        title: "Workforce Count Distribution",
        xAxisColumn: "Department",
        yAxisColumns: ["Headcount"],
        reason: "Easily displays the relative share of team members across departments in a clean pie visual."
      }
    ]
  }
};
