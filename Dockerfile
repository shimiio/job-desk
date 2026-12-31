# 1. Build the site
FROM node:24-alpine AS web
WORKDIR /src
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

# 2. Build the API
FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS api
WORKDIR /src
COPY api/JobDesk.Api.csproj ./
RUN dotnet restore
COPY api/ ./
RUN dotnet publish --no-restore -c Release -o /out

# 3. The final image holds only the results; build tools stay behind
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
WORKDIR /app
COPY --from=api /out ./
COPY --from=web /src/dist ./wwwroot
# The app runs without root rights and may write only to its data folder.
RUN mkdir data && chown $APP_UID data
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "JobDesk.Api.dll"]
