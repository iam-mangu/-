import { useState } from "react";
import "./ScheduleApp.css";

export default function CalendarApp() {

  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today); 
  const [selectedDate, setSelectedDate] = useState(today); 
  const [events, setEvents] = useState([]); 
  const [input, setInput] = useState("");

  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const selectedDateKey = formatDate(selectedDate);

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const dates = [];
  for (let i = 0; i < firstDay; i++) dates.push(null);
  for (let d = 1; d <= lastDate; d++) dates.push(d);
  while (dates.length % 7 !== 0) dates.push(null);

  const weeks = [];
  for (let i = 0; i < dates.length; i += 7) weeks.push(dates.slice(i, i + 7));

  const changeMonth = (offset) => {
    setCurrentDate(new Date(year, month + offset, 1));
  };

  const handleDateClick = (day) => {
    if (day) setSelectedDate(new Date(year, month, day));
  };

  const addEvent = () => {
    if (!input.trim()) return;
    const newEvent = {
      id: Date.now(),
      date: selectedDateKey,
      text: input,
      done: false,
    };
    setEvents([...events, newEvent]);
    setInput("");
  };

  const toggleDone = (id) => {
    setEvents(events.map(ev => ev.id === id ? { ...ev, done: !ev.done } : ev));
  };

  const deleteEvent = (id) => {
    setEvents(events.filter(ev => ev.id !== id));
  };

  const groupedEvents = events.reduce((groups, event) => {
    if (!groups[event.date]) groups[event.date] = [];
    groups[event.date].push(event);
    return groups;
  }, {});

  return (
    <div className="app">
      <h1 className="title">나의 일정관리 앱</h1>

      <div className="layout">
        <section className="left-panel">
          <div className="calendar-header">
            <button onClick={() => changeMonth(-1)}>◀</button>
            <h2>{year}년 {month + 1}월</h2>
            <button onClick={() => changeMonth(1)}>▶</button>
          </div>

          <table className="calendar-table">
            <thead>
              <tr>
                {["일", "월", "화", "수", "목", "금", "토"].map(d => <th key={d}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, i) => (
                <tr key={i}>
                  {week.map((day, j) => {
                    const dateObj = day ? new Date(year, month, day) : null;
                    const isToday = dateObj && formatDate(dateObj) === formatDate(today);
                    const isSelected = dateObj && formatDate(dateObj) === selectedDateKey;
                    const hasEvent = day && events.some(e => e.date === formatDate(dateObj));

                    return (
                      <td key={j} onClick={() => handleDateClick(day)}
                          className={`${day ? "clickable" : ""} ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}>
                        {day}
                        {hasEvent && <div className="event-dot" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="input-box">
            <h3>선택한 날짜: {selectedDateKey}</h3>
            <div className="input-row">
              <input value={input} onChange={(e) => setInput(e.target.value)} 
                     onKeyDown={(e) => e.key === "Enter" && addEvent()} placeholder="할 일을 입력하세요" />
              <button onClick={addEvent}>추가</button>
            </div>
          </div>
        </section>

        <section className="right-panel">
          <h2>전체 일정 목록</h2>
          {Object.keys(groupedEvents).length === 0 ? (
            <p className="empty">등록된 일정이 없습니다.</p>
          ) : (
            Object.entries(groupedEvents).sort().map(([date, dateEvents]) => (
              <div key={date} className="date-group">
                <h3 className="date-title">{date}</h3>
                <ul className="event-list">
                  {dateEvents.map(ev => (
                    <li key={ev.id} className="event-item">
                      <button className={`check-btn ${ev.done ? "checked" : ""}`} onClick={() => toggleDone(ev.id)}>
                        {ev.done ? "✓" : ""}
                      </button>
                      <span className={ev.done ? "done-text" : ""}>{ev.text}</span>
                      <button className="delete-btn" onClick={() => deleteEvent(ev.id)}>삭제</button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}