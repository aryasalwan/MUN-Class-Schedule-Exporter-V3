document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("DownloadICS").addEventListener("click", function () {
    get_classes_info_from_api();
  });
});

import { createEvents } from "ics";
import { util } from "webpack";
function createIcsEventFromCourse(courseData, meeting) {
  if (!courseData.meetingTimes || courseData.meetingTimes.length === 0) {
    console.log("null being hit");

    return null;
  }
  // console.log(meeting);
  // const meeting = courseData.meetingTimes[0];

  const parseDate = (dateStr) => {
    const parts = dateStr.split("/");
    const date = new Date(dateStr);
    return date;
  };

  const parseTime = (timeStr) => {
    return {
      hours: parseInt(timeStr.substring(0, 2), 10),
      minutes: parseInt(timeStr.substring(2, 4), 10),
    };
  };

  const startDate = parseDate(courseData.learnerRegStartFromDate);
  const startTime = parseTime(meeting.beginTime);
  const endTime = parseTime(meeting.endTime);
  const untilDate = parseDate(courseData.learnerRegStartToDate);

  const daysMap = {
    monday: "MO",
    tuesday: "TU",
    wednesday: "WE",
    thursday: "TH",
    friday: "FR",
    saturday: "SA",
    sunday: "SU",
  };

  let byDays = [];
  for (const [key, code] of Object.entries(daysMap)) {
    if (meeting[key] === true) {
      byDays.push(code);
    }
  }
  // Convert month by adding 1
  const untilString = `${untilDate.getFullYear()}${String(
    untilDate.getMonth() + 1
  ).padStart(2, "0")}${String(untilDate.getDay()).padStart(2, "0")}T235959`;

  const recurrenceRule = `FREQ=WEEKLY;BYDAY=${byDays.join(
    ","
  )};INTERVAL=1;UNTIL=${untilString}`;

  const instructor =
    courseData.faculty && courseData.faculty[0]
      ? courseData.faculty[0].displayName
      : "TBA";

  const description = [
    `CRN: ${courseData.courseReferenceNumber}`,
    `Instructor: ${instructor}`,
    `Email: ${courseData.faculty?.[0]?.emailAddress || ""}`,
    `Campus: ${meeting.campusDescription}`,
  ].join("\n");
  let startDate_ = 0;
  if (byDays[0] === "MO") {
    startDate_ = startDate.getDate() - startDate.getDay() + 1;
  }
  if (byDays[0] === "TU") {
    startDate_ = startDate.getDate() - startDate.getDay() + 2;
  }
  if (byDays[0] === "WE") {
    startDate_ = startDate.getDate() - startDate.getDay() + 3;
  }
  if (byDays[0] === "TH") {
    startDate_ = startDate.getDate() - startDate.getDay() + 4;
  }
  if (byDays[0] === "FR") {
    startDate_ = startDate.getDate() - startDate.getDay() + 5;
  }
  return {
    title: `${courseData.subjectCourse} - ${courseData.courseTitle}`,
    description: description,
    location: `${meeting.building} ${meeting.room}`,

    start: [
      startDate.getFullYear(),
      startDate.getMonth() + 1,
      startDate_, //Subtratcing the day should give Sunday +1 to monday.
      startTime.hours,
      startTime.minutes,
    ],

    end: [
      startDate.getFullYear(),
      startDate.getMonth() + 1,
      startDate_, //Subtratcing the day should give Sunday +1 to monday.
      endTime.hours,
      endTime.minutes,
    ],

    recurrenceRule: recurrenceRule,

    startInputType: "local",
    startOutputType: "local", //ensure classes dont shift when time zone changes.
    status: "CONFIRMED",
    busyStatus: "BUSY",
  };
}
async function get_classes_info_from_api() {
  let res = await fetch(
    "https://self-service.mun.ca/StudentRegistrationSsb/ssb/classRegistration/getMeetingInformationForRegistrations"
  );
  let res_json = await res.json();
  // console.log(res_json);
  // let ics_event = createIcsEventFromCourse(res_json[0]);
  // console.log(ics_event);
  let ics_events = res_json.flatMap((res_json_i) => {
    return res_json_i.meetingTimes.map((meeting) =>
      createIcsEventFromCourse(res_json_i, meeting)
    );
  });
  console.log(ics_events);
  let createdEvents = await createEvents(ics_events);

  const blob = new Blob([createdEvents?.value], {
    type: "text/calendar;charset=utf-8",
  });
  const url = window.URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "Schedule.ics";
  document.body.appendChild(anchor);
  anchor.click();

  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
  console.log("Download triggered!");
  return;
}
