FROM postgres:15-alpine

# Install Redis
RUN apk add --no-cache redis

# Copy startup script
COPY start-services.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/start-services.sh

# Expose both PostgreSQL and Redis ports
EXPOSE 5432 6379

CMD ["/usr/local/bin/start-services.sh"]
