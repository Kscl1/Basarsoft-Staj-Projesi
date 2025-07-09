using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class LineService : ILineService
    {
        private readonly ILineRepository _lineRepository;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public LineService(IMapper mapper, ILineRepository lineRepository, IGeometryService geometryService)
        {
            _mapper = mapper;
            _lineRepository = lineRepository;
            _geometryService = geometryService;
        }

        public ApiResponse<List<LineDto>> GetAllLines()
        {
            var lines = _lineRepository.GetAll();
            var lineDtos = _mapper.Map<List<LineDto>>(lines);
            if (lineDtos.Count == 0)
                return ApiResponse<List<LineDto>>.SuccessResult(lineDtos, "Çizgiler bulunamadı.");
            return ApiResponse<List<LineDto>>.SuccessResult(lineDtos, "Tüm çizgiler başarıyla alındı.");
        }

        public ApiResponse<LineDto> GetLineById(int id)
        {
            var line = _lineRepository.GetById(id);
            if (line == null)
                return ApiResponse<LineDto>.ErrorResult($"Çizgi {id} bulunamadı.");
            var lineDto = _mapper.Map<LineDto>(line);
            return ApiResponse<LineDto>.SuccessResult(lineDto, "Çizgi başarıyla alındı.");
        }

        public ApiResponse<LineDto> AddLine(LineDto lineDto)
        {
            if (lineDto == null)
                return ApiResponse<LineDto>.ErrorResult("Çizgi verisi boş olamaz.");
            if (!_geometryService.IsValidWKT(lineDto.WKT))
                return ApiResponse<LineDto>.ErrorResult("Geçersiz WKT formatı.");
            try
            {
                var line = _mapper.Map<Line>(lineDto);
                line.WKT = _geometryService.NormalizeWKT(lineDto.WKT);
                var addedLine = _lineRepository.Add(line);
                var addedLineDto = _mapper.Map<LineDto>(addedLine);
                return ApiResponse<LineDto>.SuccessResult(addedLineDto, "Çizgi başarıyla eklendi.");
            }
            catch (Exception ex)
            {
                return ApiResponse<LineDto>.ErrorResult($"WKT dönüştürme hatası: {ex.Message}");
            }
        }

        public ApiResponse<LineDto> UpdateLine(int id, LineDto lineDto)
        {
            if (lineDto == null)
                return ApiResponse<LineDto>.ErrorResult("Çizgi verisi güncellenemez.");
            if (!_geometryService.IsValidWKT(lineDto.WKT))
                return ApiResponse<LineDto>.ErrorResult("Geçersiz WKT formatı.");
            try
            {
                var line = _mapper.Map<Line>(lineDto);
                line.WKT = _geometryService.NormalizeWKT(lineDto.WKT);
                var result = _lineRepository.Update(id, line);
                if (result == null)
                    return ApiResponse<LineDto>.ErrorResult($"Çizgi {id} bulunamadı.");
                var resultDto = _mapper.Map<LineDto>(result);
                return ApiResponse<LineDto>.SuccessResult(resultDto, "Çizgi başarıyla güncellendi.");
            }
            catch (Exception ex)
            {
                return ApiResponse<LineDto>.ErrorResult($"WKT dönüştürme hatası: {ex.Message}");
            }
        }

        public ApiResponse<bool> DeleteLine(int id)
        {
            var success = _lineRepository.Delete(id);
            if (!success)
                return ApiResponse<bool>.ErrorResult($"Çizgi {id} bulunamadı.");
            return ApiResponse<bool>.SuccessResult(true, "Çizgi başarıyla silindi.");
        }
    }
}
