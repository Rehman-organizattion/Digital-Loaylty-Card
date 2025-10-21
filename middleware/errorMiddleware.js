import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

const logger = winston.createLogger({
    level:"silly",
    format:winston.format.combine(
        winston.format.timestamp({format:"YYYY-MM-DD HH:mm:ss" }),
        winston.format.printf(({ timestamp, level, message }) => `${timestamp} ${level.toUpperCase()} : ${message}`)
    ),
    transports: [
      new winston.transports.Console(),
      new DailyRotateFile({
      filename: "logs/error-%DATE%.log",
      datePattern: "YYYY-MM-DD" ,
      level: "silly",
      maxSize: "20m",   
      maxFiles: "14d",
      append:true
    })
    ]
});


const errorHandler = (error, req, res, next) => {
  const statusCode = res.statusCode ? res.statusCode : 400;

  const message = error.message || "Something went wrong";

  logger.error(`${req.method} ${req.originalUrl} - ${statusCode} - ${message}`);

  res.status(statusCode).json({
    status: statusCode,
    message: message,
  });
};

export default errorHandler;
