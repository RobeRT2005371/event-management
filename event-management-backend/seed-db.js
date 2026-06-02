const pool = require("./db");

async function seedDatabase() {
  try {
    // Insert sample users
    await pool.query(`
      INSERT INTO users (name, email, password, role) VALUES
      ('Admin User', 'admin@example.com', '$2a$10$example', 'admin'),
      ('John Doe', 'john@example.com', '$2a$10$example', 'student'),
      ('Jane Smith', 'jane@example.com', '$2a$10$example', 'staff')
      ON CONFLICT DO NOTHING;
    `);
    console.log("✅ Sample users inserted");

    // Insert sample events
    await pool.query(`
      INSERT INTO events (title, description, date, location, image) VALUES
      ('Tech Innovation Summit', 'Discover cutting-edge technologies and innovations in the tech industry.', '2026-06-12', 'Main Hall', 'https://images.unsplash.com/photo-1551836022-d5d88e9218df'),
      ('Cultural Festival', 'Celebrate diverse cultures from around the world.', '2026-07-05', 'Campus Grounds', 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe'),
      ('Business Leadership Workshop', 'Learn from industry leaders and develop your leadership skills.', '2026-08-20', 'Auditorium', 'https://images.unsplash.com/photo-1522199710521-72d69614c702'),
      ('Art & Design Expo', 'Explore contemporary and traditional art from talented artists.', '2026-09-15', 'Art Gallery', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d'),
      ('Football Match', 'Watch our university team compete in an exciting football match.', '2026-10-10', 'Sports Complex', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211'),
      ('Volleyball Match', 'Cheer for our team in this thrilling volleyball tournament.', '2026-11-25', 'Indoor Stadium', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211'),
      ('Basketball Championship', 'Experience the excitement of college basketball.', '2026-12-05', 'Sports Arena', 'https://images.unsplash.com/photo-1546519638-68e109498ffc'),
      ('Chess Tournament', 'Compete with fellow chess enthusiasts from the university.', '2026-12-20', 'Main Hall', 'https://images.unsplash.com/photo-1606710003805-4471cabf0c2f'),
      ('Tennis Championship', 'Watch the best tennis players compete on campus.', '2026-12-30', 'Tennis Court', 'https://images.unsplash.com/photo-1554224313-926579fac429')
      ON CONFLICT DO NOTHING;
    `);
    console.log("✅ Sample events inserted");

    console.log("✅ Database seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Database seeding error:", error);
    process.exit(1);
  }
}

seedDatabase();
