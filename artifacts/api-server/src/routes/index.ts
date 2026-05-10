import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import propertiesRouter from "./properties";
import bookingsRouter from "./bookings";
import reviewsRouter from "./reviews";
import wishlistRouter from "./wishlist";
import hostRouter from "./host";
import locationsRouter from "./locations";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(propertiesRouter);
router.use(bookingsRouter);
router.use(reviewsRouter);
router.use(wishlistRouter);
router.use(hostRouter);
router.use(locationsRouter);

export default router;
