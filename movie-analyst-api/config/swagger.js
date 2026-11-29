const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Movie Analyst API',
      version: '1.0.0',
      description:
        'API RESTful modernizada con arquitectura MVC y documentación Swagger para Movie Analyst.',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3030}`,
        description: 'Entorno local',
      },
    ],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;