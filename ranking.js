let rawData = [];
$(document).ready(function () {
  $.getJSON("vbw_ranking_women.json", function (response) {
    const teamList = response.teams.map((team) => ({
      name: team.federationName,
      flagUrl: team.flagUrl,
      rankToDisplay: team.rank,
      points: team.points,
    }));

    renderRanking(teamList);

  }).fail(function () {
    $("#ranking").html(
      `<div class="text-danger">ไม่สามารถโหลดข้อมูล vbw_ranking_women.json ได้</div>`
    );
  });
});

function renderRanking(teamList,dateStr = "") {
  const startRank = parseInt($("#startRank").val()) || 1; // อ่านค่าจาก input
  const endRank = startRank + 15;
  const container = $("#ranking");
  container.empty();

  if (dateStr) {
    const formattedDate = new Date(dateStr).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });


    const day = parseInt(dateStr.split("-")[2], 10);
    console.log('day : ',{day, dateStr});
    if (day % 2 === 0) {
      console.log(' Data: Event ');
      $("#rankingDate").css({
        "background-color": "#0c04f6",
        "color": "#f0f0f0",
        "padding": "5px",
        "border-radius": "5px",
    "opacity": "1" // บังคับทึบ
      });
    } else {
      console.log(' Data: Odd ');
      $("#rankingDate").css({
        "background-color": "#f0f0f0",
        "color": "#0c04f6",
        "padding": "5px",
        "border-radius": "5px",
    "opacity": "1" // บังคับทึบ
      });
    }


    $("#rankingDate").text(`อันดับประจำวันที่ ${formattedDate}`);
  } else {
    $("#rankingDate").text(""); // ล้างถ้าไม่มีวันที่
  }

  // กรองเฉพาะทีมที่อยู่อันดับในช่วงที่ต้องการ
  const filteredTeams = teamList.filter((team) => {
    return team.rankToDisplay >= startRank && team.rankToDisplay <= endRank;
  });

  // สร้าง UI สำหรับแต่ละทีมที่กรองแล้ว
  filteredTeams.forEach((team) => {
    const rankBar = $(`
      <div class="rank-bar">
        <div class="rank-number">${team.rankToDisplay}</div>
        <img class="flag" src="${team.flagUrl}" alt="${team.name}" />
        <div class="team-name">${team.name}</div>
        <div class="points">${team.points}</div>
      </div>
    `);
    container.append(rankBar);
  });
}

let animationInterval = null;
$('#speed').on('input', function () {
  $('#speedLabel').text($(this).val());
});

$("#animateBtn").on("click", function () {
  const allDates = Object.keys(historicalRankings).sort();
  const direction = $("#direction").val();
  const speed = parseInt($("#speed").val());

  // ✅ กรองตามวันที่ที่กำหนด
  const startDate = $("#startDate").val(); // YYYY-MM-DD
  const endDate = $("#endDate").val();     // YYYY-MM-DD

  const filteredDates = allDates.filter((d) => {
    return (!startDate || d >= startDate) && (!endDate || d <= endDate);
  });

  const orderedDates = direction === "backward" ? [...filteredDates].reverse() : filteredDates;
  let currentIndex = 0;

  // ⛔ กรณีไม่มีข้อมูลในช่วงนั้น
  if (orderedDates.length === 0) {
    alert("ไม่มีข้อมูลในช่วงวันที่ที่เลือก");
    return;
  }

  $("#animateBtn").prop("disabled", true);
  $("#stopBtn").prop("disabled", false);

  if (animationInterval) clearInterval(animationInterval);

  animationInterval = setInterval(() => {
    if (currentIndex >= orderedDates.length) {
      clearInterval(animationInterval);
      $("#animateBtn").prop("disabled", false);
      $("#stopBtn").prop("disabled", true);
      return;
    }

    const date = orderedDates[currentIndex];
    const dataForDate = historicalRankings[date];
    renderRanking(dataForDate, date);
    currentIndex++;
  }, speed);
});


$("#stopBtn").on("click", function () {
  if (animationInterval) {
    clearInterval(animationInterval);
    animationInterval = null;
  }
  $("#animateBtn").prop("disabled", false);
  $("#stopBtn").prop("disabled", true);
});

// สมมติ teamList คือข้อมูลที่อ่านจากไฟล์ JSON เรียบร้อยแล้ว

let historicalRankings = {};

function generateHistoricalRankings(rawData) {
  const historicData = {}; // key = date, value = array of teams
  const latestDate = rawData.date.split(" - ")[0]; // "17 Jul 2025"
  const latestISODate = new Date(latestDate).toISOString().slice(0, 10); // "2025-07-17"

  // 🧱 1. เริ่มจากข้อมูลปัจจุบัน
  const teamPoints = {}; // key = name, value = current point

  // ✅ setup teamPoints ใช้ teamCode เป็น key
  rawData.teams.forEach((team) => {
    teamPoints[team.federationCode] = team.decimalPoints;
  });

  // 🔁 ฟังก์ชันช่วย snapshot
  function snapshotPoints(dateStr) {
    const teamSnapshot = rawData.teams.map((team) => {
      const code = team.federationCode;

      return {
        date: dateStr,
        name: team.federationName,
        flagUrl: team.flagUrl,
        code: code,
        points: parseFloat((Number(teamPoints[code]) || 0).toFixed(2)), // ✅ ใช้ federationCode
      };
    });

    // ✅ จัดอันดับ
    teamSnapshot.sort((a, b) => b.points - a.points);
    teamSnapshot.forEach((team, index) => {
      team.rankToDisplay = index + 1;
    });

    historicData[dateStr] = teamSnapshot;
  }

  // 🔹 สร้าง snapshot แรก (ล่าสุด)
  snapshotPoints(latestISODate);

  // 🧱 2. สร้าง match log ย้อนหลัง
  let matchLogs = [];
  rawData.teams.forEach((team) => {
    team.teamMatches.forEach((match) => {
      matchLogs.push({
        date: match.localDate.slice(0, 10), // YYYY-MM-DD
        homeCode: match.homeTeamCode,
        awayCode: match.awayTeamCode,
        increment: match.increment,
        isHomeTeamActive: match.isHomeTeamActive,
        isAwayTeamActive: match.isAwayTeamActive,
      });
    });
  });

  // 🔁 เรียงย้อนหลัง
  matchLogs.sort((a, b) => new Date(b.date) - new Date(a.date));

  // 🛠 3. เดินย้อนวันละก้าว

  for (const log of matchLogs) {
    const {
      date,
      homeCode,
      awayCode,
      increment,
      isHomeTeamActive,
      isAwayTeamActive,
    } = log;

    // ถ้ายังไม่มี snapshot ในวันนั้น → copy ล่าสุดก่อนหน้า
    if (!historicData[date]) {
      // ทำ deep copy จากวันล่าสุดที่มีอยู่ (ใกล้ๆ)
      const prevDate = Object.keys(historicData)
        .sort()
        .find((d) => d > date);
      if (!prevDate) continue; // ข้ามหากหาไม่ได้
      const copyFrom = JSON.parse(JSON.stringify(historicData[prevDate]));

      // ดึง points เป็น base
      copyFrom.forEach((team) => {
        teamPoints[team.name] = team.points;
      });

      snapshotPoints(date); // สร้าง snapshot ใหม่
    }

    // 💡 update point โดยย้อนกลับ increment
    if (isHomeTeamActive) {
      teamPoints[homeCode] = parseFloat(
        (teamPoints[homeCode] || 0) - increment
      ).toFixed(2);
    }
    if (isAwayTeamActive) {
      teamPoints[awayCode] = parseFloat(
        (teamPoints[awayCode] || 0) - increment
      ).toFixed(2);
    }

    // ✅ update snapshot ในวันนั้น
    snapshotPoints(date);
  }

  return historicData;
}

// ปุ่ม Analyze
$("#analyzeBtn").on("click", function () {
  if (rawData.length === 0) {
    alert("ยังไม่มีข้อมูลทีม กรุณาเลือกไฟล์ก่อน");
    return;
  }

  historicalRankings = generateHistoricalRankings(rawData);

  // เปิดปุ่ม Animate Start เมื่อข้อมูลย้อนหลังก็พร้อม
  $("#animateBtn").prop("disabled", false);

  // แสดงข้อมูลล่าสุดก่อน (ตัวอย่าง)
  const latestDate = Object.keys(historicalRankings)[0];
  //renderRanking(historicalRankings[latestDate]);
  renderRanking(historicalRankings[latestDate], latestDate);

  console.log("🎉 สร้างข้อมูลย้อนหลังเรียบร้อย:", historicalRankings);
  setupLineChartButton(historicalRankings);
});

// โหลดข้อมูลจากไฟล์ JSON
$('input[type="file"]').on("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();

reader.onload = function (event) {
  try {
    const data = JSON.parse(event.target.result);
    rawData = data;
    renderRanking(rawData.teams);

    $("#analyzeBtn").prop("disabled", false);

    // ✅ คำนวณ min/max date
    const allLocalDates = [];

    data.teams.forEach((team) => {
      team.teamMatches.forEach((match) => {
        const d = match.localDate.slice(0, 10); // YYYY-MM-DD
        allLocalDates.push(d);
      });
    });

    const minDate = allLocalDates.sort()[0];
    const maxDate = new Date(data.date.split(" - ")[0]).toISOString().slice(0, 10);

    $("#startDate").attr("min", minDate).attr("max", maxDate).val(minDate);
    $("#endDate").attr("min", minDate).attr("max", maxDate).val(maxDate);

  } catch (err) {
    alert("ไม่สามารถอ่านไฟล์ JSON ได้");
  }
};

  reader.readAsText(file);
});

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).replace(/ /g, "/"); // เปลี่ยนช่องว่างเป็น "/"
}

function updateDateLabels() {
  const startVal = $("#startDate").val();
  const endVal = $("#endDate").val();
  console.log('startVal Data: ',startVal);

  if (startVal) {
    $("#lblStart").text("เริ่ม: " + formatDate(startVal));
  }
  if (endVal) {
    $("#lblEnd").text("สิ้นสุด: " + formatDate(endVal));
  }
}

$("#startDate, #endDate").on("change", updateDateLabels);


