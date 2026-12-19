import { useState } from "react";
import {
  ArrowRight, MapPin, Menu, X, Headphones,
  Plane, Star, Sparkles, Phone, Globe,
  Compass, Heart, ShieldCheck
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const destinations = [
  {
    name: "Bali",
    country: "Indonesia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    visitors: "12,400+",
    description: "Discover tropical paradise, temples and sunsets."
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900",
    visitors: "8,200+",
    description: "Experience mountains, snow and breathtaking views."
  },
  {
    name: "Maldives",
    country: "Indian Ocean",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900",
    visitors: "9,800+",
    description: "Escape into crystal-clear waters and island luxury."
  },
  {
    name: "Kyoto",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900",
    visitors: "6,500+",
    description: "Explore ancient traditions and peaceful streets."
  },
  {
    name: "Dubai",
    country: "United Arab Emirates",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900",
    visitors: "11,200+",
    description: "Discover luxury, adventure and modern wonders."
  },
  {
    name: "Santorini",
    country: "Greece",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900",
    visitors: "7,100+",
    description: "Fall in love with white villages and blue seas."
  }
];

const stories = [
  {
    name: "Rahul Sharma",
    place: "Bali, Indonesia",
    text: "The entire experience felt effortless. I just explained what I wanted and the team helped me plan everything.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
  },
  {
    name: "Priya Nair",
    place: "Switzerland",
    text: "I was confused about where to travel. The recommendations helped me discover a trip I will never forget.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"
  },
  {
    name: "Arjun Mehta",
    place: "Maldives",
    text: "A smooth planning experience from the first conversation to the final destination. Absolutely loved it.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100"
  }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    destination: ""
  });

  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [feedback, setFeedback] = useState(false);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });

    setMenuOpen(false);
  };

  // Normalize Indian phone numbers
  const normalizePhone = (phone) => {
    let cleaned = phone.replace(/[\s()-]/g, "");

    if (cleaned.startsWith("+")) {
      return cleaned;
    }

    if (cleaned.startsWith("91") && cleaned.length === 12) {
      return `+${cleaned}`;
    }

    if (cleaned.length === 10) {
      return `+91${cleaned}`;
    }

    return cleaned;
  };

  // REQUEST BOLNA OUTBOUND CALL
  const handleCall = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!consent) {
      setMessage("Please provide consent before requesting a call.");
      setMessageType("error");
      return;
    }

    const phone = normalizePhone(form.phone);

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      setMessage("Please enter a valid phone number with country code.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/call`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_name: form.name.trim(),
          phone,
          destination: form.destination,
          consent: true
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to initiate your call."
        );
      }

      if (!data.execution_id) {
        throw new Error("No call execution ID was returned.");
      }

      localStorage.setItem(
        "travel_execution_id",
        data.execution_id
      );

      localStorage.setItem(
        "travel_customer",
        JSON.stringify({
          name: form.name,
          phone,
          destination: form.destination
        })
      );

      setMessage(
        "Success! Your AI travel assistant has received your call request. Please keep your phone nearby."
      );

      setMessageType("success");

    } catch (error) {
      console.error("Call request error:", error);

      setMessage(
        error.message || "Unable to connect to the travel assistant."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  // SUBMIT CUSTOMER FEEDBACK
  const submitFeedback = async (e) => {
    e.preventDefault();

    setFeedbackMessage("");

    const executionId = localStorage.getItem(
      "travel_execution_id"
    );

    if (!executionId) {
      setFeedbackMessage(
        "No call record found. Please complete a travel enquiry first."
      );
      return;
    }

    setFeedbackLoading(true);

    try {
      const response = await fetch(`${API}/api/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          execution_id: executionId,
          rating,
          review: review.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to submit feedback."
        );
      }

      setFeedbackMessage("Thank you! Your feedback was saved.");
      setReview("");

    } catch (error) {
      console.error("Feedback error:", error);

      setFeedbackMessage(
        error.message || "Unable to save feedback."
      );

    } finally {
      setFeedbackLoading(false);
    }
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-inner">

          <a href="#home" className="logo">
            <span className="logo-icon">
              <Compass size={25} />
            </span>
            <span>travora<span className="logo-dot">.</span></span>
          </a>

          <div className={`nav-links ${menuOpen ? "open" : ""}`}>
            <a onClick={() => scrollTo("home")}>Home</a>
            <a onClick={() => scrollTo("destinations")}>Destinations</a>
            <a onClick={() => scrollTo("stories")}>Stories</a>
            <a onClick={() => scrollTo("about")}>About us</a>

            <button
              className="nav-mobile-btn"
              onClick={() => scrollTo("contact")}
            >
              Talk to our AI <ArrowRight size={16} />
            </button>
          </div>

          <button
            className="nav-cta"
            onClick={() => scrollTo("contact")}
          >
            Plan your trip <ArrowRight size={16} />
          </button>

          <button
            className="menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-overlay"></div>

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={15} />
            YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h1>
            Leave the noise.<br />
            <span>Find your somewhere.</span>
          </h1>

          <p>
            Sometimes all you need is a different view.
            Let us help you discover places that make you feel alive again.
          </p>

          <div className="hero-buttons">

            <button
              className="primary-btn"
              onClick={() => scrollTo("contact")}
            >
              Start your journey <ArrowRight size={18} />
            </button>

            <button
              className="outline-btn"
              onClick={() => scrollTo("destinations")}
            >
              Explore destinations
            </button>

          </div>

          <div className="hero-bottom">
            <div className="avatar-stack">
              {stories.map((story) => (
                <img
                  key={story.name}
                  src={story.image}
                  alt=""
                />
              ))}
            </div>

            <span>
              <strong>Thousands</strong> of journeys, countless memories.
            </span>
          </div>

        </div>

        <div className="hero-scroll">
          SCROLL TO EXPLORE <span></span>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section">

        <div className="stat">
          <h2>25<span>+</span></h2>
          <p>Dream destinations</p>
        </div>

        <div className="stat">
          <h2>12<span>K+</span></h2>
          <p>Happy travellers</p>
        </div>

        <div className="stat">
          <h2>4.9<span>/5</span></h2>
          <p>Experience rating</p>
        </div>

        <div className="stat">
          <h2>24<span>/7</span></h2>
          <p>AI travel assistance</p>
        </div>

      </section>

      {/* DESTINATIONS */}
      <section
        className="section destinations-section"
        id="destinations"
      >

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              THE WORLD IS WAITING
            </span>

            <h2>
              Places worth <span>getting lost in.</span>
            </h2>

            <p>
              Not just destinations. Experiences you'll carry forever.
            </p>
          </div>

          <button
            className="text-btn"
            onClick={() => scrollTo("contact")}
          >
            Find my destination <ArrowRight size={17} />
          </button>

        </div>

        <div className="destination-grid">

          {destinations.map((place, index) => (

            <article
              className={`destination-card card-${index}`}
              key={place.name}
            >

              <img
                src={place.image}
                alt={place.name}
                loading="lazy"
              />

              <div className="destination-shade"></div>

              <div className="destination-top">

                <span className="location-tag">
                  <MapPin size={13} />
                  {place.country}
                </span>

                <span className="heart-icon">
                  <Heart size={17} />
                </span>

              </div>

              <div className="destination-info">

                <h3>{place.name}</h3>

                <p>{place.description}</p>

                <div className="destination-bottom">

                  <span>
                    <Globe size={14} />
                    {place.visitors} visitors*
                  </span>

                  <button
                    onClick={() => {
                      setForm({
                        ...form,
                        destination: place.name
                      });

                      scrollTo("contact");
                    }}
                  >
                    Explore <ArrowRight size={16} />
                  </button>

                </div>

              </div>

            </article>

          ))}

        </div>

        <p className="demo-note">
          *Visitor figures are illustrative demo values, not live statistics.
        </p>

      </section>

      {/* EXPERIENCE */}
      <section className="experience-section" id="about">

        <div className="experience-image">

          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200"
            alt="Beautiful lake surrounded by mountains"
          />

          <div className="image-caption">
            <Sparkles size={18} />
            <span>
              Life is too short for ordinary journeys.
            </span>
          </div>

        </div>

        <div className="experience-content">

          <span className="eyebrow">
            TRAVEL, REIMAGINED
          </span>

          <h2>
            Less planning.<br />
            <span>More living.</span>
          </h2>

          <p>
            We believe travel should feel exciting, not exhausting.
            Tell us what's on your mind. Our AI travel assistant
            helps turn your ideas into your next adventure.
          </p>

          <div className="feature">
            <div><Headphones /></div>
            <span>
              <strong>Talk naturally</strong>
              <small>
                Have a real conversation with your AI travel assistant.
              </small>
            </span>
          </div>

          <div className="feature">
            <div><Compass /></div>
            <span>
              <strong>Discover possibilities</strong>
              <small>
                Find destinations that match your mood and interests.
              </small>
            </span>
          </div>

          <div className="feature">
            <div><ShieldCheck /></div>
            <span>
              <strong>Personal assistance</strong>
              <small>
                Get guidance throughout your travel planning journey.
              </small>
            </span>
          </div>

          <button
            className="primary-btn"
            onClick={() => scrollTo("contact")}
          >
            Meet your travel assistant <ArrowRight size={18} />
          </button>

        </div>

      </section>

      {/* STORIES */}
      <section className="section stories-section" id="stories">

        <div className="section-heading centered">

          <span className="eyebrow">
            REAL STORIES, BEAUTIFUL MEMORIES
          </span>

          <h2>
            They went. They felt. <span>They remember.</span>
          </h2>

          <p>
            Every journey has a story. Here's what travellers say.
          </p>

        </div>

        <div className="stories-grid">

          {stories.map((story) => (

            <article className="story-card" key={story.name}>

              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={16} fill="currentColor" />
                ))}
              </div>

              <p>"{story.text}"</p>

              <div className="story-author">

                <img src={story.image} alt={story.name} />

                <div>
                  <strong>{story.name}</strong>
                  <small>{story.place}</small>
                </div>

              </div>

            </article>

          ))}

        </div>

        <p className="demo-note">
          Sample testimonials for this product demonstration.
        </p>

      </section>

      {/* AI CALL CTA */}
      <section className="call-banner">

        <div className="call-banner-content">

          <span className="eyebrow">
            YOUR PERSONAL TRAVEL COMPANION
          </span>

          <h2>
            One conversation could<br />
            change your next journey.
          </h2>

          <p>
            Forget complicated forms and endless searching.
            Just talk to us.
          </p>

          <button
            className="light-btn"
            onClick={() => scrollTo("contact")}
          >
            <Phone size={17} />
            Talk to our AI assistant
          </button>

        </div>

        <div className="call-decoration">
          <Headphones size={100} />
        </div>

      </section>

      {/* ENQUIRY FORM */}
      <section className="section contact-section" id="contact">

        <div className="contact-info">

          <span className="eyebrow">
            LET'S GET YOU OUT THERE
          </span>

          <h2>
            Your next adventure<br />
            starts with <span>hello.</span>
          </h2>

          <p>
            Tell us a little about yourself and where you'd love to go.
            Our AI travel assistant will reach out for a conversation.
          </p>

          <div className="contact-benefit">
            <div><Phone /></div>
            <span>
              <strong>A real phone call</strong>
              <small>
                Our AI assistant contacts your phone number.
              </small>
            </span>
          </div>

          <div className="contact-benefit">
            <div><Heart /></div>
            <span>
              <strong>Made around you</strong>
              <small>
                Share your preferences and travel dreams.
              </small>
            </span>
          </div>

        </div>

        <div className="form-card">

          <div className="form-heading">

            <span className="form-icon">
              <Plane size={22} />
            </span>

            <div>
              <h3>Let's plan something beautiful.</h3>
              <p>Fill in your details to get started.</p>
            </div>

          </div>

          <form onSubmit={handleCall}>

            <label>Your name</label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />

            <label>Phone number</label>

            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
              required
            />

            <label>Where do you want to go?</label>

            <select
              value={form.destination}
              onChange={(e) =>
                setForm({
                  ...form,
                  destination: e.target.value
                })
              }
              required
            >

              <option value="">
                Choose your dream destination
              </option>

              {destinations.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}

              <option value="Not sure yet">
                Not sure yet
              </option>

              <option value="Somewhere unexpected">
                Somewhere unexpected
              </option>

            </select>

            <label className="consent">

              <input
                type="checkbox"
                checked={consent}
                onChange={(e) =>
                  setConsent(e.target.checked)
                }
              />

              <span>
                I agree to receive an AI-generated phone call
                regarding my travel enquiry.
              </span>

            </label>

            <button
              className="submit-btn"
              type="submit"
              disabled={loading}
            >

              {loading
                ? "Connecting to AI..."
                : "Request my AI call"
              }

              <ArrowRight size={18} />

            </button>

            {message && (
              <p
                className="form-message"
                style={{
                  color: messageType === "error"
                    ? "#c0392b"
                    : "#32845a"
                }}
              >
                {message}
              </p>
            )}

            <p className="privacy-note">
              <ShieldCheck size={14} />
              Your information is used for this travel enquiry.
            </p>

          </form>

        </div>

      </section>

      {/* FEEDBACK */}
      <section className="feedback-section">

        <div>

          <span className="eyebrow">
            HELP US GET BETTER
          </span>

          <h2>How was your experience?</h2>

          <p>
            Your feedback helps us create better journeys.
          </p>

        </div>

        <button
          className="outline-dark-btn"
          onClick={() => setFeedback(!feedback)}
        >
          {feedback ? "Close feedback" : "Share feedback"}
          <ArrowRight size={17} />
        </button>

        {feedback && (

          <form
            className="feedback-form"
            onSubmit={submitFeedback}
          >

            <p>Rate your experience</p>

            <div className="rating">

              {[1, 2, 3, 4, 5].map((n) => (

                <button
                  type="button"
                  key={n}
                  onClick={() => setRating(n)}
                  className={n <= rating ? "active" : ""}
                >
                  <Star fill="currentColor" />
                </button>

              ))}

            </div>

            <textarea
              placeholder="Tell us about your experience..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
              required
            />

            <button
              className="submit-btn"
              type="submit"
              disabled={feedbackLoading}
            >
              {feedbackLoading
                ? "Submitting..."
                : "Submit feedback"
              }
              <ArrowRight size={17} />
            </button>

            {feedbackMessage && (
              <p className="form-message">
                {feedbackMessage}
              </p>
            )}

          </form>

        )}

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-top">

          <div>

            <a href="#home" className="logo footer-logo">
              <span className="logo-icon">
                <Compass size={25} />
              </span>
              <span>
                travora<span className="logo-dot">.</span>
              </span>
            </a>

            <p>
              Step outside your everyday.<br />
              Discover a world waiting for you.
            </p>

          </div>

          <div className="footer-links">

            <strong>Explore</strong>

            <a onClick={() => scrollTo("destinations")}>
              Destinations
            </a>

            <a onClick={() => scrollTo("stories")}>
              Traveller stories
            </a>

            <a onClick={() => scrollTo("contact")}>
              Plan your trip
            </a>

          </div>

          <div className="footer-links">

            <strong>Discover</strong>

            <a onClick={() => scrollTo("about")}>
              About Travora
            </a>

            <a onClick={() => scrollTo("contact")}>
              AI Assistant
            </a>

            <a onClick={() => scrollTo("contact")}>
              Contact
            </a>

          </div>

        </div>

        <div className="footer-bottom">

          <span>
            © 2026 Travora. All rights reserved.
          </span>

          <span>
            Made for the love of travelling. <Heart size={13} />
          </span>

        </div>

      </footer>

    </div>
  );
}

export default App;