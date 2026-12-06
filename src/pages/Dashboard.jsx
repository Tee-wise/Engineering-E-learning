import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { levels, allCourses } from "../data/courses";
import SearchBar from "../components/Searchbar";
import Hero from "../components/Hero";
import CourseCard from "../components/CourseCard";

export default function Dashboard() {
  const [query, setQuery] = useState("");

  // Deep search implementation: Search flat courses list if querying, otherwise show categories
  const searchResults = query 
    ? allCourses.filter(course => 
        course.code.toLowerCase().includes(query.toLowerCase()) || 
        course.title.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="main-content">
      <SearchBar query={query} setQuery={setQuery} />
      {!query && <Hero />}
      
      <section className="category-heading" id="courses">
        {query ? "Search Results" : "COURSE CATEGORIES"}
      </section>

      {query ? (
        <div className="course-list">
          {searchResults.length > 0 ? (
            searchResults.map(course => (
              <Link key={course.id} to={`/courses/${course.level}/${course.id}`} className="subject-card">
                <BookOpen size={22} />
                <div>
                  <strong>{course.code}</strong>
                  <p>{course.title}</p>
                </div>
              </Link>
            ))
          ) : (
            <p>No courses found for "{query}".</p>
          )}
        </div>
      ) : (
        <section className="courses-grid">
          {levels.map((level) => (
            <CourseCard key={level.id} level={level} />
          ))}
        </section>
      )}

      <section className="info-strip">
        <div>
          <strong>Dashboard</strong>
          <span>Your optimized learning space</span>
        </div>
        <Link to="/study-plan" className="study-plan-link">
          Open Study Plan <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
