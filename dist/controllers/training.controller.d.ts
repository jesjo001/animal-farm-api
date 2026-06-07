import { Request, Response, NextFunction } from 'express';
export declare const getTrainingModelInfo: (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getTrainingStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getTrainingSamples: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const startTraining: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const validateTrainingSample: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteTrainingSamples: (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=training.controller.d.ts.map