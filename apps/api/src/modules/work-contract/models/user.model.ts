import { EnduranceSchema, EnduranceModelType, EnduranceDocumentType } from '@programisto/endurance-core';
import { Types } from 'mongoose';

@EnduranceModelType.modelOptions({
    schemaOptions: {
        collection: 'users',
        timestamps: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true },
        _id: true,
        validateBeforeSave: false,
        strict: false
    }
})
class WorkContractUser extends EnduranceSchema {
    @EnduranceModelType.prop({ required: true })
    public firstname!: string;

    @EnduranceModelType.prop({ required: true })
    public lastname!: string;

    @EnduranceModelType.prop({ type: [Types.ObjectId], ref: 'WorkContract', default: [] })
    public workContracts!: Types.ObjectId[];

    @EnduranceModelType.prop({ required: false, default: true })
    public isActive!: boolean;

    public static getModel() {
        return WorkContractUserModel;
    }
}

const WorkContractUserModel = EnduranceModelType.getModelForClass(WorkContractUser);
export default WorkContractUserModel;
export type UserDocument = EnduranceDocumentType<WorkContractUser>;
