export interface IPelicula {
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
  imdbID: string;
  // Detalles adicionales
  Genre?: string;
  Director?: string;
  Writer?: string;
  Actors?: string; 
  Plot?: string;
  Language?: string;
  Country?: string;
  Awards?: string;
  Ratings?: { Source: string; Value: string }[];
  Runtime?: string;
  // ⭐ NUEVO: Añade esta línea para solucionar el error
  imdbRating?: string;    // ← CALIFICACIÓN DE IMDb
  // Opcional: también puedes añadir estas si las necesitas
  imdbVotes?: string;
  Released?: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response?: string;
  Error?: string;
}