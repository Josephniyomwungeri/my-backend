import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaCalendarAlt,
  FaHandshake,
  FaHistory,
  FaFire,
} from "react-icons/fa";
import {
  Modal,
  Button,
  Tooltip,
  OverlayTrigger,
  Pagination,
} from "react-bootstrap";
import Header from "./Header";
import "./News.css";

const ITEMS_PER_PAGE = 6; // 6 items total per page (3 per row)

const PaginatedNewsSection = ({
  title,
  icon,
  items,
  setActiveItem,
  isDateVisible = false,
}) => {
  const [currentPage, setCurrentPage] = useState(1);

  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentItems = items.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const tooltip = <Tooltip id="tooltip">Click to view more details</Tooltip>;

  return (
    <>
      <h4 className="mt-5 mb-3 highlighted-section" >
        {icon}
        {title}
      </h4>
      <div className="row">
        {currentItems.map((item) => (
          <div key={item.id} className="col-md-4 mb-4">
            <OverlayTrigger placement="top" overlay={tooltip}>
              <div
                className="card h-100"
                onClick={() => setActiveItem(item)}
                style={{ cursor: "pointer" }}
              >
                <img
                  src={item.image}
                  alt={item.title || item.name}
                  className="card-img-top"
                />
                <div className="card-body">
                  {isDateVisible && (
                    <span className="text-muted d-block mb-2">
                      <FaCalendarAlt className="me-1" /> {item.date.split("T")[0]}
                    </span>
                  )}
                  <h6>{item.title || item.name}</h6>
                </div>
              </div>
            </OverlayTrigger>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination className="justify-content-center">
          {Array.from({ length: totalPages }, (_, i) => (
            <Pagination.Item
              key={i + 1}
              active={i + 1 === currentPage}
              onClick={() => handlePageChange(i + 1)}
            >
              {i + 1}
            </Pagination.Item>
          ))}
        </Pagination>
      )}
    </>
  );
};

const PageWithNews = () => {
  const [newsList, setNewsList] = useState([]);
  const [activeItem, setActiveItem] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:3001/api/news")
      .then((response) => {
        setNewsList(response.data);
      })
      .catch((error) => {
        console.error("Error fetching news:", error);
      });
  }, []);

  const categorizedNews = {
    pastExperience: newsList.filter(
      (news) => news.category === "past_experience"
    ),
    upcomingEvents: newsList.filter(
      (news) => news.category === "upcoming_event"
    ),
    partners: newsList.filter((news) => news.category === "partner"),
    generalNews: newsList.filter((news) => news.category === "general_news"),
  };

  return (
    <>
      <Header />
      <div className="container my-5" id="newss">
        <div className="text-center mb-4">
          <h2 className="fw-bold mt-3">Latest Updates</h2>
        </div>

        <PaginatedNewsSection
          title=" Past Experience"
          icon={<FaHistory style={{ marginRight: "8px" }} />}
          items={categorizedNews.pastExperience}
          setActiveItem={setActiveItem}
        />

        <PaginatedNewsSection
          title=" Upcoming Events"
          icon={<FaCalendarAlt style={{ marginRight: "8px" }} />}
          items={categorizedNews.upcomingEvents}
          setActiveItem={setActiveItem}
        />

        <PaginatedNewsSection
          title=" Partners"
          icon={<FaHandshake style={{ marginRight: "8px" }} />}
          items={categorizedNews.partners}
          setActiveItem={setActiveItem}
        />

        <PaginatedNewsSection
          title=" Trending News"
          icon={<FaFire className="burning-fire" style={{ marginLeft: "8px" }} />}
          items={categorizedNews.generalNews}
          setActiveItem={setActiveItem}
          isDateVisible={true}
        />

        {/* Modal */}
        {activeItem && (
          <Modal show onHide={() => setActiveItem(null)} centered>
            <Modal.Header closeButton>
              <Modal.Title>{activeItem.title || activeItem.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <img
                src={activeItem.image}
                alt={activeItem.title || activeItem.name}
                className="img-fluid mb-3 rounded"
              />
              <p>{activeItem.description || activeItem.content}</p>
              {activeItem.link && (
                <a
                  href={activeItem.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="custom-lin"
                  style={{ textDecoration: "none" }}
                >
                  Click Here For More Info {activeItem.link}
                </a>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setActiveItem(null)}>
                Close
              </Button>
            </Modal.Footer>
          </Modal>
        )}
      </div>
    </>
  );
};

export default PageWithNews;
