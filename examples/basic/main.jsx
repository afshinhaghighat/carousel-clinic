import { createRoot } from 'react-dom/client';
import { Carousel } from 'carousel-clinic';
import 'carousel-clinic/styles.css';

const photos = [
  { id: 'lake', color: '#2f6feb', caption: 'Lake at dawn' },
  { id: 'dunes', color: '#a85d00', caption: 'Dunes' },
  { id: 'forest', color: '#0b7a5c', caption: 'Forest trail' },
  { id: 'city', color: '#7239e0', caption: 'City lights' },
];

function App() {
  return (
    <>
      <h1>Featured places</h1>
      <Carousel
        label="Featured places"
        autoplay={{ interval: 4000 }}
        loop
        onSlideChange={(e) => console.log(`slide ${e.index} (${e.id}) via ${e.reason}`)}
      >
        {photos.map((p) => (
          <Carousel.Slide key={p.id} id={p.id}>
            <figure style={{ margin: 0, height: 280, borderRadius: 12, background: p.color, color: '#fff', display: 'grid', alignContent: 'end', padding: 24 }}>
              <figcaption style={{ fontSize: 24, fontWeight: 700 }}>{p.caption}</figcaption>
            </figure>
          </Carousel.Slide>
        ))}
      </Carousel>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
