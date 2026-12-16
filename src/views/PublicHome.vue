<template>
  <div class="landing-container">
    <nav class="navbar navbar-dark shadow-lg">
      <div class="container-fluid nav-row">
        <a class="navbar-brand" href="#">
          <img src="../assets/Logo.jpg" alt="Anubis Gym Logo" class="logo" />
          <span class="brand-title gradient-text">Anubis Gym</span>
        </a>
        <div class="nav-actions">
          <button
            v-if="auth.isAuthenticated"
            class="btn btn-gradient"
            @click="goHome"
          >
            <i class="bi bi-speedometer2 me-2"></i>
            <span v-if="auth.inMemberPortal">My Portal</span>
            <span v-else>
              <span class="d-none d-sm-inline">Go to </span>Dashboard
            </span>
          </button>
          <template v-else>
            <router-link to="/member/login" class="btn btn-gradient">
              <i class="bi bi-person-circle me-2"></i>
              <span
                >Member<span class="d-none d-sm-inline"> Portal</span
                ><span class="d-sm-none">s</span></span
              >
            </router-link>
            <router-link
              to="/login"
              class="btn btn-outline-light btn-admin"
              aria-label="Administrator Login"
            >
              <i class="bi bi-shield-lock"></i>
              <span class="d-none d-sm-inline ms-2">Administrator Login</span>
            </router-link>
          </template>
        </div>
      </div>
    </nav>

    <header class="hero-section text-center text-white">
      <div class="hero-overlay">
        <h1 class="display-3 fw-bold anim-fade-up-1">FORGE YOUR LEGACY</h1>
        <p class="lead col-md-8 mx-auto anim-fade-up-2">
          Welcome to Anubis Gym: the Biggest GYM In Aswan. Where strength meets
          legacy. We are not just a gym; we are a community dedicated to
          building the best version of you.
        </p>
        <div class="hero-actions anim-fade-up-3">
          <router-link
            v-if="!auth.isAuthenticated"
            to="/register"
            class="btn btn-gradient btn-lg"
          >
            <i class="bi bi-person-plus-fill me-2"></i>Become a Member
          </router-link>
          <button
            class="btn btn-outline-light btn-lg"
            @click="scrollToFeatures"
          >
            Discover Anubis
          </button>
        </div>
      </div>
    </header>

    <section id="features" class="features-section py-5">
      <div class="container">
        <h2 class="text-center gradient-text fw-bold mb-4 mb-md-5 anim-fade-in">
          WHY CHOOSE ANUBIS?
        </h2>
        <div class="row g-3 g-md-4">
          <div
            v-for="(feature, index) in features"
            :key="feature.title"
            class="col-md-4"
            :class="`anim-feature-card-${index + 1}`"
          >
            <div class="card feature-card glass-card h-100">
              <i class="bi card-icon" :class="feature.icon"></i>
              <h4 class="fw-semibold">{{ feature.title }}</h4>
              <p>{{ feature.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer class="text-center py-4">
      <div class="social-icons mb-3">
        <i class="bi bi-facebook"></i>
        <i class="bi bi-instagram"></i>
        <i class="bi bi-twitter-x"></i>
        <i class="bi bi-youtube"></i>
      </div>
      <p class="copyright">
        &copy; {{ year }} Anubis Gym. All Rights Reserved.
      </p>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { auth, homeFor } from "../stores/auth";

const router = useRouter();
const year = new Date().getFullYear();

const features = [
  {
    icon: "bi-boxes",
    title: "Premium Equipment",
    text: "State-of-the-art machinery for every workout, from cardio to heavy lifting.",
  },
  {
    icon: "bi-star-fill",
    title: "Expert Coaches",
    text: "Certified, professional coaches dedicated to your goals and specialized in various disciplines.",
  },
  {
    icon: "bi-shield-lock-fill",
    title: "24/7 Secure Access",
    text: "Train on your schedule. Our facility is open all day, every day, with top-tier security.",
  },
];

const goHome = () => {
  router.push(homeFor(auth.session));
};

const scrollToFeatures = () => {
  document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
};
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;900&display=swap");

.landing-container {
  background: #111;
  color: #fff;
  font-family: "Montserrat", sans-serif;
}

.navbar {
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #ff416c;
  position: sticky;
  top: 0;
  z-index: 1000;
}
.navbar-brand {
  display: flex;
  align-items: center;
  margin: 0;
}
.logo {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  margin-right: 15px;
  border: 2px solid #ff416c;
}
.brand-title {
  font-size: 1.8rem;
  font-weight: 700;
}
.gradient-text {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.nav-actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  touch-action: manipulation;
}
.btn-gradient {
  background: linear-gradient(90deg, #ff4b2b, #ff416c, #ff4b2b);
  background-size: 200% auto;
  border: none;
  color: #fff;
  font-weight: 600;
  border-radius: 12px;
  padding: 0.5rem 1.25rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}
.btn-gradient:active,
.btn-outline-light:active {
  transform: scale(0.97);
}
.btn-admin {
  border-radius: 8px;
}

.hero-section {
  padding: 8rem 2rem 6rem;
  background: url("../assets/pexels-victorfreitas-841131.jpg") no-repeat center;
  background-size: cover;
  background-attachment: fixed;
}
.hero-overlay {
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.6),
    rgba(0, 0, 0, 0.8)
  );
  padding: 3rem;
  border-radius: 20px;
}
.hero-section .display-3 {
  font-weight: 900;
  text-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.hero-actions .btn {
  padding: 0.8rem 2.5rem;
  font-size: 1.2rem;
}

.features-section {
  background: linear-gradient(135deg, #000, #2c3e50, #111);
  scroll-margin-top: 80px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1.5px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  padding: 2.5rem;
  text-align: center;
  transition: all 0.3s ease;
}
.card-icon {
  font-size: 3rem;
  color: #ff416c;
  margin-bottom: 1.5rem;
}
.feature-card h4 {
  color: #fff;
  margin-bottom: 1rem;
}
.feature-card p {
  color: #ccc;
  font-size: 0.95rem;
  margin: 0;
}

footer {
  border-top: 1px solid #2a2a2a;
  padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px)) !important;
}
.social-icons {
  display: flex;
  justify-content: center;
  gap: 1rem;
}
.social-icons i {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  font-size: 1.5rem;
  color: #999;
  cursor: pointer;
}
.copyright {
  color: #999;
  font-size: 0.9rem;
  margin: 0;
}

/* Hover effects only where a real pointer exists, so they don't stick after a tap */
@media (hover: hover) {
  .btn-gradient:hover {
    background-position: right center;
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(255, 65, 108, 0.4);
  }
  .glass-card:hover {
    transform: translateY(-5px);
    border-color: #ff416c;
    box-shadow: 0 0 30px rgba(255, 65, 108, 0.3);
  }
  .social-icons i:hover {
    color: #ff416c;
  }
}

/* Phones */
@media (max-width: 575.98px) {
  .navbar {
    padding: calc(0.6rem + env(safe-area-inset-top, 0px)) 0 0.6rem;
  }
  .nav-row {
    flex-wrap: nowrap;
    gap: 0.5rem;
  }
  .logo {
    width: 36px;
    height: 36px;
    margin-right: 8px;
  }
  .brand-title {
    font-size: 1.1rem;
  }
  .nav-actions .btn {
    min-width: 44px;
    padding: 0.4rem 0.7rem;
    font-size: 0.85rem;
  }

  /* Full-screen hero with the text and buttons within thumb reach */
  .hero-section {
    display: flex;
    align-items: flex-end;
    min-height: calc(100vh - 66px);
    min-height: calc(100svh - 66px);
    padding: 0;
    background-attachment: scroll; /* fixed backgrounds misbehave on iOS */
  }
  .hero-overlay {
    width: 100%;
    padding: 8rem 1.25rem 2rem;
    border-radius: 0;
    background: linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0.25),
      rgba(0, 0, 0, 0.92) 60%
    );
    text-align: left;
  }
  .hero-section .display-3 {
    font-size: clamp(2.4rem, 13vw, 3.5rem);
    line-height: 1.05;
  }
  .hero-section .lead {
    font-size: 1rem;
    line-height: 1.6;
  }
  .hero-actions {
    flex-direction: column;
  }
  .hero-actions .btn {
    width: 100%;
    font-size: 1.05rem;
  }

  /* Compact cards: icon beside the text */
  .features-section h2 {
    font-size: 1.5rem;
  }
  .glass-card {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 1rem;
    align-content: start;
    padding: 1.25rem;
    text-align: left;
  }
  .card-icon {
    grid-row: span 2;
    font-size: 2rem;
    margin: 0;
  }
  .feature-card h4 {
    font-size: 1.1rem;
    margin-bottom: 0.35rem;
  }
}

/* Very narrow phones */
@media (max-width: 359.98px) {
  .logo {
    display: none;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
}
.anim-fade-in,
.anim-fade-up-1,
.anim-fade-up-2,
.anim-fade-up-3,
.anim-feature-card-1,
.anim-feature-card-2,
.anim-feature-card-3 {
  animation: fadeInUp 0.8s ease-out backwards;
}
.anim-fade-up-2,
.anim-feature-card-1 {
  animation-delay: 0.15s;
}
.anim-fade-up-3,
.anim-feature-card-2 {
  animation-delay: 0.3s;
}
.anim-feature-card-3 {
  animation-delay: 0.45s;
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
