import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Clock3, MapPin, Search, Users, CheckCircle2, Bell, ChevronDown, ArrowRight, Plus, X } from 'lucide-react'
import './App.css'

const demoVenues = [
  { _id: 'v1', name: 'Grand Conference Hall', location: 'Downtown Business Center', type: 'Conference', capacity: 120, pricePerHour: 250, amenities: ['Projector', 'Wi-Fi', 'Catering'], status: 'available', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80' },
  { _id: 'v2', name: 'The Garden Suite', location: 'Riverside Gardens', type: 'Event Hall', capacity: 80, pricePerHour: 180, amenities: ['Garden View', 'Sound System', 'Parking'], status: 'available', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80' },
  { _id: 'v3', name: 'Executive Boardroom', location: 'West Tower, 18th Floor', type: 'Meeting Room', capacity: 16, pricePerHour: 95, amenities: ['Video Conferencing', 'Whiteboard', 'Coffee'], status: 'available', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80' },
]

const timeOptions = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00']

function App() {
  const [venues, setVenues] = useState(demoVenues)
  const [activeVenue, setActiveVenue] = useState(demoVenues[0])
  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState('2026-11-28')
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('12:00')
  const [showModal, setShowModal] = useState(false)
  const [purpose, setPurpose] = useState('')
  const [toast, setToast] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [openMenu, setOpenMenu] = useState('')
  const [popover, setPopover] = useState('')
  const [bookings, setBookings] = useState([
    { id: 1, title: 'Design Team Review', venue: 'Executive Boardroom', date: 'Nov 28, 2026', time: '10:00 AM – 11:30 AM', status: 'Confirmed' },
    { id: 2, title: 'Client Presentation', venue: 'Grand Conference Hall', date: 'Dec 02, 2026', time: '02:00 PM – 04:00 PM', status: 'Confirmed' },
  ])

  useEffect(() => {
    fetch('/api/venues').then(r => r.ok ? r.json() : null).then(data => data?.length && setVenues(data)).catch(() => {})
  }, [])

  const filtered = useMemo(() => venues.filter(v => `${v.name} ${v.location} ${v.type}`.toLowerCase().includes(search.toLowerCase())), [venues, search])

  const confirmBooking = () => {
    if (!purpose.trim()) return setToast('Please add a booking purpose')
    if (endTime <= startTime) return setToast('End time must be after start time')
    const dateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    setBookings([{ id: Date.now(), title: purpose, venue: activeVenue.name, date: dateLabel, time: `${startTime} – ${endTime}`, status: 'Confirmed' }, ...bookings])
    setShowModal(false); setPurpose(''); setToast('Booking confirmed successfully')
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><CalendarDays size={21}/></div><span>BookSpace</span></div>
        <nav>
          <button className={`nav-item ${activePage === 'Dashboard' ? 'active' : ''}`} onClick={() => setActivePage('Dashboard')}><CalendarDays size={19}/> Dashboard</button>
          <button className={`nav-item ${activePage === 'Venues' ? 'active' : ''}`} onClick={() => setActivePage('Venues')}><MapPin size={19}/> Venues</button>
          <button className={`nav-item ${activePage === 'Bookings' ? 'active' : ''}`} onClick={() => setActivePage('Bookings')}><Clock3 size={19}/> My bookings</button>
          <button className={`nav-item ${activePage === 'Team' ? 'active' : ''}`} onClick={() => setActivePage('Team')}><Users size={19}/> Team</button>
        </nav>
        <div className="sidebar-help"><div className="help-icon">?</div><div><strong>Need help?</strong><span>View booking guide</span></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><p className="eyebrow">Friday, November 27</p><h1>Good morning, Alex</h1></div>
          <div className="top-actions"><button className="icon-button" aria-label="Notifications" onClick={() => setOpenMenu(openMenu === 'notifications' ? '' : 'notifications')}><Bell size={19}/><span className="notification-dot"/></button><div className="avatar">AM</div><div className="profile"><strong>Alex Morgan</strong><span>Administrator</span></div><button className="profile-chevron" onClick={() => setOpenMenu(openMenu === 'profile' ? '' : 'profile')} aria-label="Open profile menu"><ChevronDown size={16}/></button></div>
          {openMenu === 'notifications' && <div className="dropdown-menu notification-menu"><strong>Notifications</strong><p>Two bookings are confirmed.</p></div>}
          {openMenu === 'profile' && <div className="dropdown-menu profile-menu">
            <button className="dropdown-item" onClick={() => setOpenMenu('')}>Account settings</button>
            <button className="dropdown-item" onClick={() => setOpenMenu('')}>Logout</button>
          </div>}
        </header>

        <section className="stats-grid">
          <article><div className="stat-icon blue"><CalendarDays size={20}/></div><div><span>Today's bookings</span><strong>4</strong></div><small className="positive">+12%</small></article>
          <article><div className="stat-icon green"><CheckCircle2 size={20}/></div><div><span>Confirmed</span><strong>12</strong></div><small>This month</small></article>
          <article><div className="stat-icon purple"><Clock3 size={20}/></div><div><span>Available hours</span><strong>28</strong></div><small>This week</small></article>
        </section>

        <section className="content-grid">
          <div className="venues-column">
            <div className="section-heading"><div><p className="eyebrow">EXPLORE SPACES</p><h2>Available venues</h2></div><button className="text-button">View all <ArrowRight size={16}/></button></div>
            <div className="search-wrap"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search venues or locations..."/></div>
            <div className="venue-list">
              {filtered.map((venue) => (
                <article className={`venue-card ${activeVenue._id === venue._id ? 'selected' : ''}`} key={venue._id} onClick={() => setActiveVenue(venue)}>
                  <img src={venue.image} alt={venue.name}/>
                  <div className="venue-info"><div className="venue-title"><h3>{venue.name}</h3><span>{venue.status}</span></div><p><MapPin size={14}/> {venue.location}</p><div className="venue-meta"><span><Users size={14}/> Up to {venue.capacity}</span><span><Clock3 size={14}/> {venue.type}</span></div></div>
                  <div className="venue-price"><strong>${venue.pricePerHour}</strong><span>/ hour</span></div>
                </article>
              ))}
            </div>
          </div>

          <aside className="booking-panel">
            <div className="panel-header"><div><p className="eyebrow">NEW RESERVATION</p><h2>Book a space</h2></div><button className="add-button" onClick={() => setShowModal(true)}><Plus size={18}/></button></div>
            <div className="selected-venue"><img src={activeVenue.image} alt=""/><div><span>Selected venue</span><strong>{activeVenue.name}</strong></div></div>
            <label>Date<select value={selectedDate} onChange={e => setSelectedDate(e.target.value)}><option value="2026-11-28">Nov 28, 2026</option><option value="2026-12-01">Dec 1, 2026</option><option value="2026-12-02">Dec 2, 2026</option></select></label>
            <div className="time-grid"><label>Start time<select value={startTime} onChange={e => setStartTime(e.target.value)}>{timeOptions.map(t => <option key={t}>{t}</option>)}</select></label><label>End time<select value={endTime} onChange={e => setEndTime(e.target.value)}>{timeOptions.map(t => <option key={t}>{t}</option>)}</select></label></div>
            <label>Purpose<textarea value={purpose} onChange={e => setPurpose(e.target.value)} placeholder="What is this booking for?"/></label>
            <button className="primary-button" onClick={() => {
              if (!purpose.trim()) return setToast('Please add a booking purpose')
              if (endTime <= startTime) return setToast('End time must be after start time')
              setToast(''); setShowModal(true)
            }}>Review & book <ArrowRight size={17}/></button>
          </aside>
        </section>

        <section className="recent-section"><div className="section-heading"><h2>Upcoming bookings</h2><button className="text-button">View calendar <ArrowRight size={16}/></button></div><div className="booking-table">
          {bookings.slice(0,3).map((booking, i) => <div className="booking-row" key={booking.id}><div className={`date-block ${i % 2 ? 'lavender' : ''}`}><span>{booking.date.split(' ')[0]}</span><strong>{booking.date.split(' ')[1]?.replace(',','') || '28'}</strong></div><div className="booking-name"><strong>{booking.title}</strong><span>{booking.venue}</span></div><div className="booking-time"><Clock3 size={15}/>{booking.time}</div><span className="status"><i/> {booking.status}</span><button className="more-button">•••</button></div>)}
        </div></section>
      </main>

      {showModal && <div className="modal-backdrop" onMouseDown={() => setShowModal(false)}><div className="modal" onMouseDown={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowModal(false)}><X size={18}/></button><div className="modal-icon"><CalendarDays size={24}/></div><p className="eyebrow">CONFIRM RESERVATION</p><h2>{activeVenue.name}</h2><p className="modal-copy">Review the details below before confirming.</p><div className="modal-details"><div><span>Date</span><strong>{selectedDate}</strong></div><div><span>Time</span><strong>{startTime} – {endTime}</strong></div><div><span>Estimated total</span><strong>${activeVenue.pricePerHour * Math.max(1, Number(endTime.slice(0,2))-Number(startTime.slice(0,2)))}</strong></div></div><button className="primary-button" onClick={confirmBooking}>Confirm booking</button></div></div>}
      {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    </div>
  )
}

export default App
