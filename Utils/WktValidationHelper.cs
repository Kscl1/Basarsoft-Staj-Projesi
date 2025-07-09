namespace Basarsoft_Staj.Utilities
{
    public static class WktValidationHelper
    {
        public static bool ValidateWktInput(string wkt, string operation, ILogger? logger)
        {
            if (string.IsNullOrWhiteSpace(wkt))
            {
                logger?.LogWarning("WKT {Operation} atlandı: WKT boş veya null", operation);
                return false;
            }
            return true;
        }

        public static T ExecuteWktOperation<T>(string wkt, string operation, Func<string, T> action, T defaultValue, ILogger? logger)
        {
            if (!ValidateWktInput(wkt, operation, logger))
                return defaultValue;

            try
            {
                return action(wkt);
            }
            catch (Exception ex)
            {
                logger?.LogError(ex, "WKT {Operation} başarısız oldu: Exception - WKT: {WKT}", operation, wkt);
                return defaultValue;
            }
        }

        public static bool IsGeometryType(string wkt, params string[] allowedTypes)
        {
            return allowedTypes.Any(type => wkt.StartsWith($"{type}(", StringComparison.OrdinalIgnoreCase));
        }
    }
}