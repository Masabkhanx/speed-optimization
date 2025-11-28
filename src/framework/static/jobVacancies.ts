interface JobPosition {
    id: string;
    title: string;
    type: string;
    location: string;
    description: string;
    requirements: string[];
  }
  
  interface Department {
    id: string;
    name: string;
    positions: JobPosition[];
  }
  
  export interface JobVacanciesData {
    title: string;
    description: string;
    departments: Department[];
  }
  
  export const jobVacanciesData: JobVacanciesData = {
    title: 'jobs-title',
    description: 'jobs-description',
    departments: [
      {
        id: '1',
        name: 'jobs-department-engineering',
        positions: [
          {
            id: '1-1',
            title: 'jobs-position-frontend',
            type: 'jobs-type-fulltime',
            location: 'jobs-location-remote',
            description: 'jobs-position-frontend-description',
            requirements: [
              'jobs-position-frontend-requirement-1',
              'jobs-position-frontend-requirement-2',
              'jobs-position-frontend-requirement-3'
            ]
          },
          {
            id: '1-2',
            title: 'jobs-position-backend',
            type: 'jobs-type-fulltime',
            location: 'jobs-location-hybrid',
            description: 'jobs-position-backend-description',
            requirements: [
              'jobs-position-backend-requirement-1',
              'jobs-position-backend-requirement-2',
              'jobs-position-backend-requirement-3'
            ]
          }
        ]
      },
      {
        id: '2',
        name: 'jobs-department-marketing',
        positions: [
          {
            id: '2-1',
            title: 'jobs-position-digital',
            type: 'jobs-type-contract',
            location: 'jobs-location-remote',
            description: 'jobs-position-digital-description',
            requirements: [
              'jobs-position-digital-requirement-1',
              'jobs-position-digital-requirement-2'
            ]
          }
        ]
      }
    ]
  };