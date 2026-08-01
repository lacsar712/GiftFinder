const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const {
  models: { User },
} = require("../db");
require("dotenv").config();

module.exports = function (passport) {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  // Skip Google OAuth when credentials are not configured (e.g. Docker demo).
  if (!clientID || !clientSecret) {
    console.log("Google OAuth disabled: missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET");
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL:
          process.env.GOOGLE_REDIRECT_URL ||
          "http://localhost:8080/auth/callback",
      },
      async function (token, refreshToken, profile, done) {
        profile = profile._json;
        try {
          const user = await User.findOrCreate({
            where: { email: profile.email },
            defaults: {
              username: profile.given_name,
              password: "123",
              passportId: profile.sub,
              firstName: profile.given_name,
              lastName: profile.family_name,
              email: profile.email,
            },
          });
          done(null, user);
        } catch (error) {
          console.log(error);
        }
      }
    )
  );
};

passport.serializeUser(function (user, done) {
  done(null, user);
});

passport.deserializeUser(function (id, done) {
  User.findByPk(id, function (err, user) {
    done(err, user);
  });
});
