// analytics.js

function calculateAnalytics(defects) {
  // Toplam defect adedi
  const defectCount = defects.length;

  // Toplam onarım maliyeti
  const totalRepairCost = defects.reduce((sum, d) => sum + d.repair_cost, 0);

  // Ortalama defect maliyeti
  const averageRepairCost = defectCount ? totalRepairCost / defectCount : 0;

  // Defect türü dağılımı
  const defectTypeDistribution = {};
  defects.forEach((d) => {
    defectTypeDistribution[d.defect_type] =
      (defectTypeDistribution[d.defect_type] || 0) + 1;
  });

  // Severity dağılımı
  const severityDistribution = {};
  defects.forEach((d) => {
    severityDistribution[d.severity] =
      (severityDistribution[d.severity] || 0) + 1;
  });
  // Defect türlerine göre ortalama tamir maliyeti
  const avgRepairCostByType = {};
  const typeCostSum = {};
  const typeCount = {};

  defects.forEach((d) => {
    const type = d.defect_type;

    if (!typeCostSum[type]) {
      typeCostSum[type] = 0;
      typeCount[type] = 0;
    }

    typeCostSum[type] += d.repair_cost;
    typeCount[type]++;
  });

  // Her tür için ortalamayı hesapla
  Object.keys(typeCostSum).forEach((type) => {
    avgRepairCostByType[type] = typeCostSum[type] / typeCount[type];
  }); //
  // Arıza lokasyonlarına göre dağılım
  const defectLocationDistribution = {};

  defects.forEach((d) => {
    defectLocationDistribution[d.defect_location] =
      (defectLocationDistribution[d.defect_location] || 0) + 1;
  });
  // Şiddete göre ortalama tamir maliyeti

  const avgRepairCostBySeverity = {};
  Object.entries(severityDistribution).forEach(([sev, count]) => {
    const totalCost = defects
      .filter((d) => d.severity === sev)
      .reduce((sum, d) => sum + d.repair_cost, 0);
    avgRepairCostBySeverity[sev] = totalCost / count;
  });

  console.log("🧪 defectLocationDistribution:", defectLocationDistribution);
  return {
    defectCount,
    totalRepairCost,
    averageRepairCost,
    defectTypeDistribution,
    severityDistribution,
    avgRepairCostByType,
    defectLocationDistribution,
    avgRepairCostBySeverity,
  };
}

// Başka dosyada kullanmak için export et
module.exports = { calculateAnalytics };
