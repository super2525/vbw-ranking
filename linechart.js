let chartInstance = null;

function setupLineChartButton(historicalRankings) {
  $("#showChartBtn").on("click", function () {
    if (!historicalRankings || Object.keys(historicalRankings).length === 0) {
      alert("ยังไม่มีข้อมูลย้อนหลัง");
      return;
    }
    $("#rankingChart").show();
    $('#ranking').hide();
    const startDate = $("#startDate").val();
    const endDate = $("#endDate").val();
    const targetTeams = ["THA"];

    const sortedDates = Object.keys(historicalRankings)
      .filter(d => d >= startDate && d <= endDate)
      .sort();

    const datasets = targetTeams.map(code => {
      const data = sortedDates.map(date => {
        const snapshot = historicalRankings[date];
        const team = snapshot.find(t => t.code === code);
        return team ? team.rankToDisplay : null;
      });
      

      const teamName = historicalRankings[sortedDates[0]].find(t => t.code === code)?.name || code;
      console.log('teamName Data: ',teamName);
      console.log('historicalRankings Data: ',historicalRankings);
      return {
        label: teamName,
        data,
        borderWidth: 2,
        tension: 0.3,
        fill: false,
      };
    });

    if (chartInstance) {
      chartInstance.destroy();
    }

    const ctx = document.getElementById("rankingChart").getContext("2d");

    chartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: sortedDates.map(formatDate),
        datasets,
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "อันดับโลกย้อนหลัง",
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: อันดับ ${ctx.raw}`,
            },
          },
        },
        scales: {
          y: {
            title: { display: true, text: "อันดับโลก" },
            reverse: true,
            ticks: {
              callback: value => value,
              stepSize: 1,
            },
          },
          x: {
            title: { display: true, text: "วันที่" },
          },
        },
      },
    });
  });
}
