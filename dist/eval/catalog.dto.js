var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EvalProviderENUM } from '../enums/index.js';
export class CatalogModelDTO {
    modelId;
    label;
    family;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CatalogModelDTO.prototype, "modelId", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], CatalogModelDTO.prototype, "label", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", String)
], CatalogModelDTO.prototype, "family", void 0);
export class CatalogProviderDTO {
    provider;
    configured;
    models;
}
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    __metadata("design:type", String)
], CatalogProviderDTO.prototype, "provider", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], CatalogProviderDTO.prototype, "configured", void 0);
__decorate([
    ApiProperty({ type: [CatalogModelDTO] }),
    __metadata("design:type", Array)
], CatalogProviderDTO.prototype, "models", void 0);
export class CatalogResponseDTO {
    providers;
}
__decorate([
    ApiProperty({ type: [CatalogProviderDTO] }),
    __metadata("design:type", Array)
], CatalogResponseDTO.prototype, "providers", void 0);
