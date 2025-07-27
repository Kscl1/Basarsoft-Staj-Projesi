using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class LineService : ILineService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public LineService(IUnitOfWork unitOfWork, IMapper mapper, IGeometryService geometryService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _geometryService = geometryService;
        }

        public async Task<ApiResponse<List<LineDto>>> GetAllLinesAsync()
        {
            var lines = await _unitOfWork.Lines.GetAllAsync();
            var lineDtos = _mapper.Map<List<LineDto>>(lines);
            return ApiResponse<List<LineDto>>.SuccessResult(lineDtos, "Tüm çizgiler başarıyla getirildi");
        }

        public async Task<ApiResponse<LineDto>> GetLineByIdAsync(int id)
        {
            var line = await _unitOfWork.Lines.GetByIdAsync(id);
            if (line == null)
            {
                return ApiResponse<LineDto>.ErrorResult($"ID {id} ile çizgi bulunamadı");
            }
            var lineDto = _mapper.Map<LineDto>(line);
            return ApiResponse<LineDto>.SuccessResult(lineDto, "Çizgi başarıyla getirildi");
        }

        public async Task<ApiResponse<LineDto>> AddLineAsync(LineDto lineDto)
        {
            if (!_geometryService.IsValidWKT(lineDto.WKT))
            {
                return ApiResponse<LineDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var line = _mapper.Map<Line>(lineDto);
            line.Geometry = _geometryService.ParseWKT(lineDto.WKT);
            
            // BaseEntity alanlarını ayarla
            line.CreatedAt = DateTime.UtcNow;
            line.CreatedBy = "System"; // Bu değer authentication sisteminden gelecek
            
            await _unitOfWork.Lines.AddAsync(line);
            await _unitOfWork.CompleteAsync();

            var addedLineDto = _mapper.Map<LineDto>(line);
            return ApiResponse<LineDto>.SuccessResult(addedLineDto, "Çizgi başarıyla eklendi");
        }

        public async Task<ApiResponse<LineDto>> UpdateLineAsync(int id, LineDto lineDto)
        {
            if (!_geometryService.IsValidWKT(lineDto.WKT))
            {
                return ApiResponse<LineDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var existingLine = await _unitOfWork.Lines.GetByIdAsync(id);
            if (existingLine == null)
            {
                return ApiResponse<LineDto>.ErrorResult($"ID {id} ile çizgi bulunamadı");
            }

            _mapper.Map(lineDto, existingLine);
            existingLine.Geometry = _geometryService.ParseWKT(lineDto.WKT);
            await _unitOfWork.CompleteAsync();

            var updatedDto = _mapper.Map<LineDto>(existingLine);
            return ApiResponse<LineDto>.SuccessResult(updatedDto, "Çizgi başarıyla güncellendi");
        }

        public async Task<ApiResponse<bool>> DeleteLineAsync(int id)
        {
            var line = await _unitOfWork.Lines.GetByIdAsync(id);
            if (line == null)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile çizgi bulunamadı");
            }

            _unitOfWork.Lines.Remove(line);
            await _unitOfWork.CompleteAsync();

            return ApiResponse<bool>.SuccessResult(true, "Çizgi başarıyla silindi");
        }
    }
}
