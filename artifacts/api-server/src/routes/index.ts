import { Router, type IRouter } from "express";
import healthRouter from "./health";
import designsRouter from "./designs";
import categoriesRouter from "./categories";
import componentsRouter from "./components";
import requestsRouter from "./requests";
import testimonialsRouter from "./testimonials";
import blogRouter from "./blog";
import wishlistRouter from "./wishlist";

const router: IRouter = Router();

router.use(healthRouter);
router.use(designsRouter);
router.use(categoriesRouter);
router.use(componentsRouter);
router.use(requestsRouter);
router.use(testimonialsRouter);
router.use(blogRouter);
router.use(wishlistRouter);

export default router;
